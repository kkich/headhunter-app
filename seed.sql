-- 1. Удаление таблиц, если они существуют (для чистого запуска)
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS vacancies;
DROP TABLE IF EXISTS users;

-- 2. Создание таблицы пользователей
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL
);

-- 3. Создание таблицы вакансий
CREATE TABLE vacancies (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    category INT NOT NULL, -- 1 - IT, 2 - Продажи, 3 - Маркетинг
    salary INTEGER NOT NULL,
    experience_required INTEGER NOT NULL, -- опыт в годах
    description TEXT NOT NULL,
    company_logo_path VARCHAR(255) NOT NULL -- путь к файлам 1.jpg, 2.jpg и т.д.
);

-- 4. Создание таблицы откликов
CREATE TABLE applications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    vacancy_id INTEGER REFERENCES vacancies(id) ON DELETE CASCADE,
    apply_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    cover_letter TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'active' -- 'active' или 'withdrawn'
);

-- 5. Наполнение данными: 10 вакансий с логотипами 1.jpg - 10.jpg
INSERT INTO vacancies (title, category, salary, experience_required, description, company_logo_path) VALUES
('Frontend Developer (Vue.js)', 1, 450000, 2, 'Разработка интерфейсов на Vue.js и TypeScript.', '/images/1.jpg'),
('Backend Engineer (Node.js)', 1, 550000, 3, 'Проектирование архитектуры серверной части на Express.', '/images/2.jpg'),
('Менеджер по продажам B2B', 2, 300000, 1, 'Активный поиск клиентов и проведение презентаций.', '/images/3.jpg'),
('SMM-специалист', 3, 200000, 0, 'Ведение социальных сетей и создание контента.', '/images/4.jpg'),
('Python Developer', 1, 600000, 4, 'Разработка сложных микросервисов на FastAPI.', '/images/5.jpg'),
('Руководитель отдела маркетинга', 3, 700000, 5, 'Стратегическое планирование и управление командой.', '/images/6.jpg'),
('Торговый представитель', 2, 250000, 0, 'Работа с розничными сетями в городе.', '/images/7.jpg'),
('Системный администратор', 1, 350000, 2, 'Поддержка IT-инфраструктуры офиса.', '/images/8.jpg'),
('Content Creator', 3, 180000, 1, 'Написание текстов и сценариев для видео.', '/images/9.jpg'),
('QA Automation Engineer', 1, 480000, 2, 'Автоматизация тестирования веб-приложений.', '/images/10.jpg');

-- Примечание для конкурсанта:
-- Категории: 1 - IT, 2 - Продажи, 3 - Маркетинг [cite: 75]
-- Все изображения логотипов (1.jpg ... 10.jpg) должны находиться в папке /images/ [cite: 110]