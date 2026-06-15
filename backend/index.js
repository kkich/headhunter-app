const express = require('express');
const pool = require('./db');
require('dotenv').config();
const bcrypt = require('bcrypt');
const path = require('path');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/images', express.static(path.join(__dirname, '../images')));

function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({
      error: 'Требуется авторизация'
    });
  }

  next();
}

app.get('/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT COUNT(*) FROM vacancies');
    res.json({
      message: 'Подключение к БД работает',
      vacancies_count: result.rows[0].count
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка подключения к БД' });
  }
});

app.get('/api/vacancies', async (req, res) => {
  try {
    const { search, category, experience, sort } = req.query;

    let query = 'SELECT * FROM vacancies WHERE 1=1';
    const params = [];
    if (search) {
      params.push(`%${search}%`);
      query += ` AND title ILIKE $${params.length}`;
    }

    if (category) {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }

    if (experience) {
      params.push(experience);
      query += ` AND experience_required >= $${params.length}`;
    }

    if (sort === 'asc') {
      query += ' ORDER BY salary ASC';
    } else if (sort === 'desc') {
      query += ' ORDER BY salary DESC';
    } else {
      query += ' ORDER BY id ASC';
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка получения вакансий' });
  }
});
app.post('/api/register', async (req, res) => {
  try {
    const { username, password, full_name } = req.body;

    if (!username || !password || !full_name) {
      return res.status(400).json({ error: 'Заполните все поля' });
    }

    const userExists = await pool.query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    );

    if (userExists.rows.length > 0) {
      return res.status(400).json({ error: 'Пользователь уже существует' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await pool.query(
      'INSERT INTO users (username, password_hash, full_name) VALUES ($1, $2, $3)',
      [username, passwordHash, full_name]
    );

    res.status(201).json({ message: 'Регистрация прошла успешно' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка регистрации' });
  }
});
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    const user = result.rows[0];
    const isPasswordCorrect = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordCorrect) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    req.session.user = {
      id: user.id,
      username: user.username,
      full_name: user.full_name
    };

    res.json({ message: 'Вход выполнен успешно', user: req.session.user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка входа' });
  }
});

app.get('/api/me', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Пользователь не авторизован' });
  }

  res.json(req.session.user);
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ message: 'Выход выполнен успешно' });
  });
});

app.get('/api/profile', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, username, full_name FROM users WHERE id = $1',
      [req.session.user.id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Ошибка получения профиля'
    });
  }
});

app.post('/api/applications', requireAuth, async (req, res) => {
  try {
    const { vacancy_id, cover_letter } = req.body;

    await pool.query(
      `
      INSERT INTO applications
      (user_id, vacancy_id, cover_letter)
      VALUES ($1, $2, $3)
      `,
      [
        req.session.user.id,
        vacancy_id,
        cover_letter
      ]
    );

    res.status(201).json({
      message: 'Отклик успешно отправлен'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Ошибка создания отклика'
    });
  }
});

app.get('/api/applications/my', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
        applications.id,
        applications.apply_date,
        applications.cover_letter,
        applications.status,
        vacancies.title,
        vacancies.category,
        vacancies.salary,
        vacancies.experience_required,
        vacancies.company_logo_path
      FROM applications
      JOIN vacancies ON applications.vacancy_id = vacancies.id
      WHERE applications.user_id = $1
      ORDER BY applications.apply_date DESC
      `,
      [req.session.user.id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Ошибка получения откликов'
    });
  }
});

app.patch('/api/applications/:id/withdraw', requireAuth, async (req, res) => {
  try {
    const applicationId = req.params.id;

    const result = await pool.query(
      `
      UPDATE applications
      SET status = 'withdrawn'
      WHERE id = $1
      AND user_id = $2
      RETURNING *
      `,
      [applicationId, req.session.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Отклик не найден'
      });
    }

    res.json({
      message: 'Отклик отозван'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Ошибка отзыва отклика'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});