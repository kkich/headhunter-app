const vacanciesList = document.getElementById('vacancies-list');
const categoryFilter = document.getElementById('category-filter');
const experienceFilter = document.getElementById('experience-filter');
const salarySort = document.getElementById('salary-sort');
const searchInput = document.getElementById('search-input');

const categories = {
  1: 'IT',
  2: 'Продажи',
  3: 'Маркетинг'
};

async function loadVacancies() {
  const params = new URLSearchParams();
  if (searchInput.value.trim()) {
    params.append('search', searchInput.value.trim());
  }

  if (categoryFilter.value) {
    params.append('category', categoryFilter.value);
  }

  if (experienceFilter.value) {
    params.append('experience', experienceFilter.value);
  }

  if (salarySort.value) {
    params.append('sort', salarySort.value);
  }

  const response = await fetch(`/api/vacancies?${params.toString()}`);
  const vacancies = await response.json();

  vacanciesList.innerHTML = '';

  vacancies.forEach((vacancy) => {
    const card = document.createElement('div');
    card.className = 'vacancy-card';

    card.innerHTML = `
      <img class="vacancy-logo" src="${vacancy.company_logo_path}" alt="Логотип компании">

      <div class="vacancy-info">
        <h2>${vacancy.title}</h2>
        <p class="vacancy-meta">Категория: ${categories[vacancy.category]}</p>
        <p class="vacancy-meta">Опыт: ${vacancy.experience_required} лет</p>
        <p class="vacancy-meta">Зарплата: ${vacancy.salary} ₸</p>
        <p>${vacancy.description}</p>

        <form class="apply-form" data-vacancy-id="${vacancy.id}">
          <textarea name="cover_letter" placeholder="Введите сопроводительное письмо" required></textarea>
          <button class="btn btn-primary" type="submit">Откликнуться</button>
        </form>
      </div>
    `;

    vacanciesList.appendChild(card);
    const form = card.querySelector('.apply-form');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const coverLetter = form.querySelector('textarea').value.trim();
      const vacancyId = form.dataset.vacancyId;

      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          vacancy_id: vacancyId,
          cover_letter: coverLetter
        })
      });

      if (response.status === 401) {
        window.location.href = '/login.html';
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        alert(data.error);
        return;
      }

      alert(data.message);
      form.reset();
    });
    
  });
}

async function updateAuthLink() {
  const authLink = document.getElementById('auth-link');

  try {
    const response = await fetch('/api/me');

    if (!response.ok) {
      authLink.textContent = 'Войти';
      authLink.href = '/login.html';
      return;
    }

    authLink.textContent = 'Выйти';
    authLink.href = '#';

    authLink.addEventListener('click', async (event) => {
      event.preventDefault();

      await fetch('/api/logout', {
        method: 'POST'
      });

      window.location.reload();
    });

  } catch (error) {
    console.error(error);
  }
}

searchInput.addEventListener('input', loadVacancies);
categoryFilter.addEventListener('change', loadVacancies);
experienceFilter.addEventListener('change', loadVacancies);
salarySort.addEventListener('change', loadVacancies);

loadVacancies();
updateAuthLink();