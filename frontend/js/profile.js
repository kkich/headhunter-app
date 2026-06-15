const fullName = document.getElementById('full-name');
const username = document.getElementById('username');
const logoutLink = document.getElementById('logout-link');
const applicationsList = document.getElementById('applications-list');

async function loadProfile() {
  const response = await fetch('/api/profile');

  if (response.status === 401) {
    window.location.href = '/login.html';
    return;
  }

  const user = await response.json();

  fullName.textContent = user.full_name;
  username.textContent = user.username;
}

async function loadApplications() {
  const response = await fetch('/api/applications/my');

  if (response.status === 401) {
    window.location.href = '/login.html';
    return;
  }

  const applications = await response.json();

  applicationsList.innerHTML = '';

  if (applications.length === 0) {
    applicationsList.innerHTML = '<p>У вас пока нет откликов.</p>';
    return;
  }

  applications.forEach((application) => {
    const card = document.createElement('div');
    card.className = 'application-card';

    const date = new Date(application.apply_date).toLocaleDateString('ru-RU');

    card.innerHTML = `
      <img src="${application.company_logo_path}" alt="Логотип" class="application-logo">

      <div>
        <h3>${application.title}</h3>
        <p><strong>Дата отклика:</strong> ${date}</p>
        <p><strong>Статус:</strong> ${application.status}</p>
        <p><strong>Зарплата:</strong> ${application.salary} ₸</p>
        <p><strong>Письмо:</strong> ${application.cover_letter}</p>
        <button class="btn btn-danger withdraw-btn" data-id="${application.id}">
          Отозвать
        </button>
      </div>
    `;

    applicationsList.appendChild(card);
    const withdrawButton = card.querySelector('.withdraw-btn');

    if (application.status === 'withdrawn') {
      withdrawButton.disabled = true;
      withdrawButton.textContent = 'Уже отозван';
    }

    withdrawButton.addEventListener('click', async () => {
      const response = await fetch(`/api/applications/${application.id}/withdraw`, {
        method: 'PATCH'
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error);
        return;
      }

      alert(data.message);
      loadApplications();
    });
  });
}

logoutLink.addEventListener('click', async (event) => {
  event.preventDefault();

  await fetch('/api/logout', {
    method: 'POST'
  });

  window.location.href = '/login.html';
});

loadProfile();
loadApplications();