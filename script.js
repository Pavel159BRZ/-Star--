/* ============================================================
   ЛОГИКА АВТОРИЗАЦИИ (index.html)
   ============================================================ */

// Ключ, под которым массив пользователей хранится в LocalStorage
const USERS_KEY = 'cosmo_users';

// --- Форма входа ---
const loginForm = document.getElementById('loginForm');
const loginFormEl = document.getElementById('loginFormEl');
const loginNick = document.getElementById('loginNick');
const loginPassword = document.getElementById('loginPassword');
const loginError = document.getElementById('loginError');

// --- Форма регистрации ---
const registerForm = document.getElementById('registerForm');
const registerFormEl = document.getElementById('registerFormEl');
const regName = document.getElementById('regName');
const regSurname = document.getElementById('regSurname');
const regNick = document.getElementById('regNick');
const regPassword = document.getElementById('regPassword');
const regPasswordRepeat = document.getElementById('regPasswordRepeat');
const registerError = document.getElementById('registerError');

// --- Ссылки переключения ---
const toRegisterLink = document.getElementById('toRegister');
const toLoginLink = document.getElementById('toLogin');


/* ============================================================
   РАБОТА С LOCALSTORAGE
   ============================================================ */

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


/* ============================================================
   ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
   ============================================================ */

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

/**
 * Редирект в главное меню после успешной авторизации.
 * Строго на файл main_menu.html.
 */
function redirectToMainMenu(user) {
  localStorage.setItem('cosmo_current_user', JSON.stringify(user));
  window.location.href = 'main_menu.html';
}


/* ============================================================
   ФОНОВАЯ МУЗЫКА — ЗАПУСК ПЕРЕД РЕДИРЕКТОМ
   ============================================================ */

/**
 * Создаёт объект Audio с фоновой музыкой, запускает воспроизведение
 * и сохраняет флаг в LocalStorage, чтобы внутренние страницы знали,
 * что музыка должна играть.
 */
function startBackgroundMusic() {
  try {
    // Создаём аудио-объект
    const audio = new Audio('sounds/background_music.mp3');
    audio.loop = true;       // зацикливаем
    audio.volume = 0.35;     // комфортная громкость 35%

    // Пытаемся воспроизвести сразу — браузер может разрешить,
    // т.к. запуск идёт по действию пользователя (submit формы)
    const playPromise = audio.play();

    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        // Если браузер заблокировал — не критично,
        // на следующей странице main.js попробует снова
        console.warn('Автовоспроизведение музыки заблокировано:', err);
      });
    }

    // Флаг для внутренних страниц
    localStorage.setItem('bgMusicPlaying', 'true');

    // Сохраняем сам объект в window для отладки
    window.__bgAudio = audio;
  } catch (e) {
    console.warn('Не удалось запустить фоновую музыку:', e);
  }
}


/* ============================================================
   ОБРАБОТЧИКИ СОБЫТИЙ
   ============================================================ */

toRegisterLink.addEventListener('click', (e) => {
  e.preventDefault();
  switchForm('register');
});

toLoginLink.addEventListener('click', (e) => {
  e.preventDefault();
  switchForm('login');
});


/* ============================================================
   ЛОГИКА РЕГИСТРАЦИИ
   ============================================================ */
registerFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  clearError(registerError);

  const name = regName.value.trim();
  const surname = regSurname.value.trim();
  const nick = regNick.value.trim();
  const password = regPassword.value;
  const passwordRepeat = regPasswordRepeat.value;

  // Проверка 1: все поля заполнены
  if (!name || !surname || !nick || !password || !passwordRepeat) {
    showError(registerError, 'Пожалуйста, заполните все поля.');
    return;
  }

  // Проверка 2: минимальная длина пароля
  if (password.length < 4) {
    showError(registerError, 'Пароль должен содержать минимум 4 символа.');
    return;
  }

  // Проверка 3: пароли должны совпадать
  if (password !== passwordRepeat) {
    showError(registerError, 'Пароли не совпадают!');
    return;
  }

  // Проверка 4: уникальность ника
  if (findUserByNick(nick)) {
    showError(registerError, 'Этот ник уже используется!');
    return;
  }

  // Создаём нового пользователя с базовыми игровыми параметрами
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

  // Запускаем фоновую музыку перед редиректом
  startBackgroundMusic();

  redirectToMainMenu(newUser);
});


/* ============================================================
   ЛОГИКА ВХОДА
   ============================================================ */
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

  // Запускаем фоновую музыку перед редиректом
  startBackgroundMusic();

  redirectToMainMenu(user);
});


/* ============================================================
   ПОКАЗ / СКРЫТИЕ ПАРОЛЯ (иконки-глаза)
   ============================================================ */

// Пути к картинкам иконок
const EYE_OPEN_SRC = 'images/registration_page/eye.png';
const EYE_CLOSED_SRC = 'images/registration_page/closed_eye.png';

// Находим все иконки-переключатели на странице
const passwordToggles = document.querySelectorAll('.toggle-password');

passwordToggles.forEach((toggle) => {
  toggle.addEventListener('click', () => {
    // Определяем, к какому полю привязана иконка
    const targetId = toggle.dataset.target;
    const input = document.getElementById(targetId);
    if (!input) return;

    // Переключаем тип поля и подменяем картинку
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