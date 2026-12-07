/* ============================================================
   КОНСТАНТЫ И ССЫЛКИ НА DOM-ЭЛЕМЕНТЫ
   ============================================================ */

// Ключ, под которым массив пользователей хранится в LocalStorage
const USERS_KEY = 'cosmo_users';

// Страница, куда перенаправляем после успешной авторизации
const MAP_PAGE = 'map.html';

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

// --- Ссылки переключения между формами ---
const toRegisterLink = document.getElementById('toRegister');
const toLoginLink = document.getElementById('toLogin');


/* ============================================================
   РАБОТА С LOCALSTORAGE
   ============================================================ */

/**
 * Читает массив пользователей из LocalStorage.
 * Если данных нет или они повреждены — возвращает пустой массив.
 * @returns {Array<Object>}
 */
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

/**
 * Сохраняет массив пользователей в LocalStorage.
 * @param {Array<Object>} users
 */
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/**
 * Ищет пользователя по нику (без учёта регистра).
 * @param {string} nick
 * @returns {Object|undefined}
 */
function findUserByNick(nick) {
  const target = nick.trim().toLowerCase();
  return getUsers().find(user => user.nick.toLowerCase() === target);
}


/* ============================================================
   ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
   ============================================================ */

/**
 * Показывает текст ошибки в указанном элементе.
 */
function showError(el, message) {
  el.textContent = message;
  el.classList.remove('hidden');
}

/**
 * Скрывает сообщение об ошибке.
 */
function clearError(el) {
  el.textContent = '';
  el.classList.add('hidden');
}

/**
 * Плавно переключает отображение между формами.
 * @param {'login'|'register'} mode
 */
function switchForm(mode) {
  // Сбрасываем ошибки при каждом переключении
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
 * Сохраняет текущего пользователя и перенаправляет на карту миссий.
 * @param {Object} user
 */
function redirectToMap(user) {
  localStorage.setItem('cosmo_current_user', JSON.stringify(user));
  window.location.href = MAP_PAGE;
}


/* ============================================================
   ОБРАБОТЧИКИ СОБЫТИЙ
   ============================================================ */

// Переключение на форму регистрации
toRegisterLink.addEventListener('click', (e) => {
  e.preventDefault();
  switchForm('register');
});

// Переключение на форму входа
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

  // Считываем значения и убираем лишние пробелы
  const name = regName.value.trim();
  const surname = regSurname.value.trim();
  const nick = regNick.value.trim();
  const password = regPassword.value;
  const passwordRepeat = regPasswordRepeat.value;

  // --- Проверка 1: все ли поля заполнены ---
  if (!name || !surname || !nick || !password || !passwordRepeat) {
    showError(registerError, 'Пожалуйста, заполните все поля.');
    return;
  }

  // --- Проверка 2: минимальная длина пароля ---
  if (password.length < 4) {
    showError(registerError, 'Пароль должен содержать минимум 4 символа.');
    return;
  }

  // --- Проверка 3: совпадают ли пароль и его повтор ---
  // Это ключевая проверка, требуемая в задании.
  if (password !== passwordRepeat) {
    showError(registerError, 'Пароли не совпадают!');
    return;
  }

  // --- Проверка 4: уникальность ника ---
  // Если пользователь с таким ником уже есть в LocalStorage — ошибка.
  if (findUserByNick(nick)) {
    showError(registerError, 'Этот ник уже используется!');
    return;
  }

  // --- Все проверки пройдены: создаём нового пользователя ---
  const newUser = {
    name,
    surname,
    nick,
    password,
    level: 1,   // базовый игровой уровень
    exp: 0      // базовый опыт
  };

  // Добавляем в общий список и сохраняем
  const users = getUsers();
  users.push(newUser);
  saveUsers(users);

  // Автоматически авторизуем и отправляем на карту миссий
  redirectToMap(newUser);
});


/* ============================================================
   ЛОГИКА ВХОДА
   ============================================================ */
loginFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  clearError(loginError);

  const nick = loginNick.value.trim();
  const password = loginPassword.value;

  // Проверка на заполненность
  if (!nick || !password) {
    showError(loginError, 'Введите ник и пароль.');
    return;
  }

  // Ищем пользователя по нику
  const user = findUserByNick(nick);

  // Проверяем: найден ли пользователь и совпадает ли пароль
  if (!user || user.password !== password) {
    showError(loginError, 'Неверный ник или пароль.');
    return;
  }

  // Успешный вход — перенаправление на карту миссий
  redirectToMap(user);
});