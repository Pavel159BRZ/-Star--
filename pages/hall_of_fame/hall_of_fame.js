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

  const TOP_LIMIT = 7;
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

  /**
   * Читает ВЕСЬ массив зарегистрированных пользователей.
   * Основной ключ — cosmo_users. Фолбэк — старый users.
   * Если оба пусты, но есть currentUser — он добавляется.
   */
  function getAllUsers() {
    let arr = readJSON(LS_USERS, []);
    if (!Array.isArray(arr)) arr = [];

    if (!arr.length) {
      const legacy = readJSON('users', []);
      if (Array.isArray(legacy) && legacy.length) {
        arr = legacy;
        try {
          localStorage.setItem(LS_USERS, JSON.stringify(arr));
        } catch (e) { /* ignore */ }
      }
    }

    const current = getCurrentUser();
    if (current && current.nick && !arr.some((u) => u.nick === current.nick)) {
      arr = arr.concat([current]);
    }

    return arr;
  }

  function buildParticipants(scoreKey) {
    const currentUser = getCurrentUser();
    const currentNick = currentUser.nick || null;

    const allUsers = getAllUsers();

    const nickMap = new Map();
    allUsers.forEach((u) => {
      if (u && u.nick) nickMap.set(u.nick, u);
    });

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

    list.sort((a, b) => b.score - a.score);
    return list.slice(0, TOP_LIMIT);
  }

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

    renderLeaderboard(
      learningContainer,
      buildParticipants('exp'),
      ' EXP'
    );

    renderLeaderboard(
      fuelContainer,
      buildParticipants('fuelScore'),
      ' Топлива'
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();