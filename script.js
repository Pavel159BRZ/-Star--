const USERS_KEY = 'cosmo_users';

// Форма входа
const loginForm = document.getElementById('loginForm');
const loginFormEl = document.getElementById('loginFormEl');
const loginNick = document.getElementById('loginNick');
const loginPassword = document.getElementById('loginPassword');
const loginError = document.getElementById('loginError');

// Форма регистрации
const registerForm = document.getElementById('registerForm');
const registerFormEl = document.getElementById('registerFormEl');
const regName = document.getElementById('regName');
const regSurname = document.getElementById('regSurname');
const regNick = document.getElementById('regNick');
const regPassword = document.getElementById('regPassword');
const regPasswordRepeat = document.getElementById('regPasswordRepeat');
const registerError = document.getElementById('registerError');

// Переключения
const toRegisterLink = document.getElementById('toRegister');
const toLoginLink = document.getElementById('toLogin');


function getUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn('Не удалось прочитать список пользователей:', e);
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function findUserByNick(nick) {
  const target = nick.trim().toLowerCase();
  return getUsers().find(user => user.nick.toLowerCase() === target);
}

function showError(el, message) {
  el.textContent = message;
  el.classList.remove('hidden');
}

function clearError(el) {
  el.textContent = '';
  el.classList.add('hidden');
}

function switchForm(mode) {
  clearError(loginError);
  clearError(registerError);

  if (mode === 'register') {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
  } else {
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
  }
}

function redirectToMainMenu(user) {
  localStorage.setItem('cosmo_current_user', JSON.stringify(user));
  window.location.href = 'pages/main_menu/main_menu.html';
}

// Фоновая музыка
function startBackgroundMusic() {
  try {
    const audio = new Audio('sounds/background_music.mp3');
    audio.loop = true;
    audio.volume = 0.35;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        console.warn('Автовоспроизведение музыки заблокировано:', err);
      });
    }

    localStorage.setItem('bgMusicPlaying', 'true');
    window.__bgAudio = audio;
  } catch (e) {
    console.warn('Не удалось запустить фоновую музыку:', e);
  }
}

// Обработчик событий
toRegisterLink.addEventListener('click', (e) => {
  e.preventDefault();
  switchForm('register');
});

toLoginLink.addEventListener('click', (e) => {
  e.preventDefault();
  switchForm('login');
});

// Логика регистрации
registerFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  clearError(registerError);

  const name = regName.value.trim();
  const surname = regSurname.value.trim();
  const nick = regNick.value.trim();
  const password = regPassword.value;
  const passwordRepeat = regPasswordRepeat.value;

  if (!name || !surname || !nick || !password || !passwordRepeat) {
    showError(registerError, 'Пожалуйста, заполните все поля.');
    return;
  }

  if (password.length < 4) {
    showError(registerError, 'Пароль должен содержать минимум 4 символа.');
    return;
  }

  if (password !== passwordRepeat) {
    showError(registerError, 'Пароли не совпадают!');
    return;
  }

  if (findUserByNick(nick)) {
    showError(registerError, 'Этот ник уже используется!');
    return;
  }

  const newUser = {
    name,
    surname,
    nick,
    password,
    level: 1,
    exp: 0
  };

  const users = getUsers();
  users.push(newUser);
  saveUsers(users);

  startBackgroundMusic();
  redirectToMainMenu(newUser);
});

// Логика входа
loginFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  clearError(loginError);

  const nick = loginNick.value.trim();
  const password = loginPassword.value;

  if (!nick || !password) {
    showError(loginError, 'Введите ник и пароль.');
    return;
  }

  const user = findUserByNick(nick);

  if (!user || user.password !== password) {
    showError(loginError, 'Неверный ник или пароль.');
    return;
  }

  startBackgroundMusic();
  redirectToMainMenu(user);
});

// Пароль (показ./скрыть)
const EYE_OPEN_SRC = 'images/registration_page/eye.png';
const EYE_CLOSED_SRC = 'images/registration_page/closed_eye.png';

const passwordToggles = document.querySelectorAll('.toggle-password');

passwordToggles.forEach((toggle) => {
  toggle.addEventListener('click', () => {
    const targetId = toggle.dataset.target;
    const input = document.getElementById(targetId);
    if (!input) return;

    if (input.type === 'password') {
      input.type = 'text';
      toggle.src = EYE_OPEN_SRC;
      toggle.alt = 'Скрыть пароль';
    } else {
      input.type = 'password';
      toggle.src = EYE_CLOSED_SRC;
      toggle.alt = 'Показать пароль';
    }
  });
});