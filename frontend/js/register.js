const form = document.getElementById('register-form');
const message = document.getElementById('message');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const full_name = document.getElementById('full_name').value.trim();

  try {
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username,
        password,
        full_name
      })
    });

    const data = await response.json();

    if (!response.ok) {
      message.textContent = data.error;
      return;
    }

    message.textContent = data.message;

    setTimeout(() => {
      window.location.href = '/login.html';
    }, 1500);

  } catch (error) {
    console.error(error);
    message.textContent = 'Ошибка соединения с сервером';
  }
});