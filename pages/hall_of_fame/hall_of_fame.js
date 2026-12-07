/* ============================================================
   hall_of_fame.js — рейтинг игроков (только реальные пользователи)
   Файл: pages/hall_of_fame/hall_of_fame.js
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     КОНСТАНТЫ
     ============================================================ */
  const LS_CURRENT_USER = 'cosmo_current_user';
  const LS_USERS = 'cosmo_users';

  const TOP_LIMIT = 7;   // максимум строк в каждой таблице

  const DEFAULT_AVATAR = '../../images/logbook/avatar/ava_1.jpg';

  /* ============================================================
     ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
     ============================================================ */

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function getCurrentUser() {
    return readJSON(LS_CURRENT_USER, null) || {};
  }

  function getUsers() {
    const arr = readJSON(LS_USERS, []);
    return Array.isArray(arr) ? arr : [];
  }

  /**
   * Собирает список участников ТОЛЬКО из реальных пользователей:
   *   - массив cosmo_users (все зарегистрированные)
   *   - текущий пользователь cosmo_current_user (даже если его нет
   *     в массиве — например, устаревшие данные)
   *
   * scoreKey: 'exp' или 'fuelScore'.
   */
  function buildParticipants(scoreKey) {
    const currentUser = getCurrentUser();
    const currentNick = currentUser.nick || null;

    const users = getUsers();

    // Уникальные пользователи по нику
    const nickMap = new Map();

    users.forEach((u) => {
      if (u && u.nick) nickMap.set(u.nick, u);
    });

    // Гарантируем наличие текущего пользователя в списке
    if (currentNick && !nickMap.has(currentNick)) {
      nickMap.set(currentNick, currentUser);
    }

    const list = [];

    nickMap.forEach((u) => {
      const avatar = u.avatar || DEFAULT_AVATAR;
      const score = Number(u[scoreKey]) || 0;
      const isMe = currentNick && u.nick === currentNick;

      list.push({
        nick: u.nick || 'Кадет',
        avatar,
        score,
        isMe: !!isMe
      });
    });

    // Сортировка по убыванию очков
    list.sort((a, b) => b.score - a.score);

    return list.slice(0, TOP_LIMIT);
  }

  /**
   * Отрисовывает таблицу лидеров.
   * Если участников нет — выводит «Пока нет участников».
   */
  function renderLeaderboard(container, participants, suffix) {
    if (!container) return;
    container.innerHTML = '';

    if (!participants.length) {
      const empty = document.createElement('p');
      empty.className = 'lb-empty';
      empty.textContent = 'Пока нет участников';
      container.appendChild(empty);
      return;
    }

    participants.forEach((p, index) => {
      const rank = index + 1;

      const row = document.createElement('div');
      row.className = 'lb-row' + (p.isMe ? ' is-me' : '');

      /* --- Левая часть: место + аватар + ник --- */
      const left = document.createElement('div');
      left.className = 'lb-left';

      const rankEl = document.createElement('div');
      rankEl.className = 'lb-rank rank-' + rank;
      rankEl.textContent = String(rank);
      left.appendChild(rankEl);

      const avatarEl = document.createElement('img');
      avatarEl.className = 'lb-avatar';
      avatarEl.src = p.avatar;
      avatarEl.alt = p.nick;
      left.appendChild(avatarEl);

      const nickEl = document.createElement('span');
      nickEl.className = 'lb-nick';
      nickEl.textContent = p.nick;

      if (p.isMe) {
        const meMark = document.createElement('span');
        meMark.className = 'lb-me-mark';
        meMark.textContent = ' (Вы)';
        nickEl.appendChild(meMark);
      }
      left.appendChild(nickEl);

      /* --- Правая часть: очки --- */
      const scoreEl = document.createElement('span');
      scoreEl.className = 'lb-score';
      scoreEl.textContent = p.score.toLocaleString('ru-RU') + suffix;

      row.appendChild(left);
      row.appendChild(scoreEl);
      container.appendChild(row);
    });
  }

  /* ============================================================
     ИНИЦИАЛИЗАЦИЯ
     ============================================================ */

  function init() {
    const learningContainer = document.getElementById('learningLeaderboard');
    const fuelContainer = document.getElementById('fuelLeaderboard');

    const learningParticipants = buildParticipants('exp');
    const fuelParticipants = buildParticipants('fuelScore');

    renderLeaderboard(learningContainer, learningParticipants, ' EXP');
    renderLeaderboard(fuelContainer, fuelParticipants, ' Топлива');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();