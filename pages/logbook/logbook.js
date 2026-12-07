/* ============================================================
   logbook.js — логика страницы «Борт-журнал»
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     КОНСТАНТЫ
     ============================================================ */
  const LS_CURRENT_USER = 'cosmo_current_user';
  const LS_USERS = 'cosmo_users';

  const LS_BG_VOLUME = 'bgMusicVolume';
  const LS_VO_VOLUME = 'voiceoverVolume';
  const LS_SFX_VOLUME = 'gameSfxVolume';

  const ADMIN_CODE = '67';
  const DEFAULT_AVATAR = '../../images/logbook/avatar/ava_1.jpg';

  /* ============================================================
     ССЫЛКИ НА DOM
     ============================================================ */
  const profileAvatar = document.getElementById('profileAvatar');
  const profileAvatarImg = document.getElementById('profileAvatarImg');
  const profileNickname = document.getElementById('profileNickname');
  const profileExp = document.getElementById('profileExp');
  const profileRole = document.getElementById('profileRole');

  const editProfileBtn = document.getElementById('editProfileBtn');
  const myWorksBtn = document.getElementById('myWorksBtn');
  const settingsBtn = document.getElementById('settingsBtn');

  const editModal = document.getElementById('editModal');
  const settingsModal = document.getElementById('settingsModal');
  const worksModal = document.getElementById('worksModal');

  const editNickname = document.getElementById('editNickname');
  const avatarChoices = document.getElementById('avatarChoices');
  const avatarUpload = document.getElementById('avatarUpload');
  const avatarUploadLabel = document.getElementById('avatarUploadLabel');
  const saveProfileBtn = document.getElementById('saveProfileBtn');

  const bgMusicVolume = document.getElementById('bgMusicVolume');
  const bgMusicVolumeValue = document.getElementById('bgMusicVolumeValue');
  const voiceoverVolume = document.getElementById('voiceoverVolume');
  const voiceoverVolumeValue = document.getElementById('voiceoverVolumeValue');
  const gameSfxVolume = document.getElementById('gameSfxVolume');
  const gameSfxVolumeValue = document.getElementById('gameSfxVolumeValue');

  const adminCodeInput = document.getElementById('adminCodeInput');
  const adminCodeBtn = document.getElementById('adminCodeBtn');
  const adminStatus = document.getElementById('adminStatus');

  const toast = document.getElementById('toast');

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

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getCurrentUser() {
    return readJSON(LS_CURRENT_USER, null);
  }

  function saveCurrentUser(user) {
    writeJSON(LS_CURRENT_USER, user);

    const users = readJSON(LS_USERS, []);
    if (Array.isArray(users)) {
      const idx = users.findIndex((u) => u.nick === user.nick);
      if (idx !== -1) {
        users[idx] = Object.assign({}, users[idx], user);
        writeJSON(LS_USERS, users);
      }
    }
  }

  function showToast(message, isError) {
    toast.textContent = message;
    toast.classList.remove('hidden');
    toast.classList.toggle('error', !!isError);

    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 3000);
  }

  function openModal(modal) {
    if (!modal) return;
    modal.classList.remove('hidden');
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.add('hidden');
  }

  function closeAllModals() {
    [editModal, settingsModal, worksModal].forEach(closeModal);
  }

  /* ============================================================
     ОТРИСОВКА ПРОФИЛЯ
     ============================================================ */

  function renderProfile() {
    const user = getCurrentUser() || {};

    const nick = user.nick || 'Кадет';
    const exp = user.exp || 0;
    const role = user.role === 'admin' ? 'admin' : 'cadet';

    profileNickname.textContent = nick;
    profileExp.textContent = `Очки: ${exp} EXP`;

    if (role === 'admin') {
      profileRole.textContent = 'Статус: Администратор';
      profileRole.classList.add('is-admin');
    } else {
      profileRole.textContent = 'Статус: Кадет';
      profileRole.classList.remove('is-admin');
    }

    const avatar = user.avatar || DEFAULT_AVATAR;
    if (profileAvatarImg) {
      profileAvatarImg.src = avatar;
      profileAvatarImg.alt = `Аватар ${nick}`;
    }

    if (profileAvatar) {
      profileAvatar.style.backgroundImage = '';
    }
  }

  /* ============================================================
     ГРОМКОСТЬ
     ============================================================ */

  function getStoredVolume(key) {
    const raw = localStorage.getItem(key);
    const n = parseInt(raw, 10);
    return Number.isFinite(n) && n >= 0 && n <= 100 ? n : 50;
  }

  function applyBgMusicVolume() {
    const v = getStoredVolume(LS_BG_VOLUME);

    if (typeof window.updateBgMusicVolume === 'function') {
      window.updateBgMusicVolume(v);
      return;
    }

    const bgAudio = document.querySelector('audio#bg-music, audio.bg-music, audio[data-bg-music]');
    if (bgAudio) bgAudio.volume = v / 100;
  }

  function updateVolumeUI() {
    const bg = getStoredVolume(LS_BG_VOLUME);
    const vo = getStoredVolume(LS_VO_VOLUME);
    const sfx = getStoredVolume(LS_SFX_VOLUME);

    if (bgMusicVolume) bgMusicVolume.value = bg;
    if (voiceoverVolume) voiceoverVolume.value = vo;
    if (gameSfxVolume) gameSfxVolume.value = sfx;

    if (bgMusicVolumeValue) bgMusicVolumeValue.textContent = bg + '%';
    if (voiceoverVolumeValue) voiceoverVolumeValue.textContent = vo + '%';
    if (gameSfxVolumeValue) gameSfxVolumeValue.textContent = sfx + '%';
  }

  function bindVolumeSliders() {
    function setup(slider, valueEl, key, onChange) {
      if (!slider) return;
      slider.addEventListener('input', () => {
        const v = parseInt(slider.value, 10) || 0;
        localStorage.setItem(key, String(v));
        if (valueEl) valueEl.textContent = v + '%';
        if (typeof onChange === 'function') onChange(v);
      });
    }

    setup(bgMusicVolume, bgMusicVolumeValue, LS_BG_VOLUME, (v) => {
      if (typeof window.updateBgMusicVolume === 'function') {
        window.updateBgMusicVolume(v);
      } else {
        const bgAudio = document.querySelector('audio#bg-music, audio.bg-music, audio[data-bg-music]');
        if (bgAudio) bgAudio.volume = v / 100;
      }
    });

    setup(voiceoverVolume, voiceoverVolumeValue, LS_VO_VOLUME, null);
    setup(gameSfxVolume, gameSfxVolumeValue, LS_SFX_VOLUME, null);
  }

  /* ============================================================
     МОДАЛКА РЕДАКТИРОВАНИЯ ПРОФИЛЯ
     ============================================================ */

  let pendingAvatar = null;

  function openEditModal() {
    const user = getCurrentUser() || {};

    editNickname.value = user.nick || '';
    pendingAvatar = user.avatar || DEFAULT_AVATAR;

    avatarChoices.querySelectorAll('.avatar-choice').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.avatar === pendingAvatar);
    });

    avatarUpload.value = '';
    avatarUploadLabel.textContent = 'Выбрать фото с устройства';

    openModal(editModal);
  }

  function bindEditModal() {
    editProfileBtn.addEventListener('click', openEditModal);

    avatarChoices.querySelectorAll('.avatar-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        avatarChoices.querySelectorAll('.avatar-choice').forEach((b) => {
          b.classList.remove('selected');
        });
        btn.classList.add('selected');
        pendingAvatar = btn.dataset.avatar;

        avatarUpload.value = '';
        avatarUploadLabel.textContent = 'Выбрать фото с устройства';
      });
    });

    avatarUpload.addEventListener('change', () => {
      const file = avatarUpload.files && avatarUpload.files[0];
      if (!file) {
        avatarUploadLabel.textContent = 'Выбрать фото с устройства';
        return;
      }

      if (!file.type.startsWith('image/')) {
        showToast('Выберите файл изображения', true);
        avatarUpload.value = '';
        avatarUploadLabel.textContent = 'Выбрать фото с устройства';
        return;
      }

      avatarUploadLabel.textContent = file.name;

      const reader = new FileReader();
      reader.onload = (e) => {
        pendingAvatar = e.target.result;
        avatarChoices.querySelectorAll('.avatar-choice').forEach((b) => {
          b.classList.remove('selected');
        });
      };
      reader.readAsDataURL(file);
    });

    saveProfileBtn.addEventListener('click', () => {
      const newNick = editNickname.value.trim();
      if (!newNick) {
        showToast('Ник не может быть пустым', true);
        return;
      }

      const user = getCurrentUser() || {};
      const oldNick = user.nick;

      if (oldNick && oldNick !== newNick) {
        const users = readJSON(LS_USERS, []);
        if (Array.isArray(users) && users.some((u) => u.nick === newNick)) {
          showToast('Такой ник уже занят', true);
          return;
        }
      }

      user.nick = newNick;
      user.avatar = pendingAvatar || DEFAULT_AVATAR;

      saveCurrentUser(user);

      const users = readJSON(LS_USERS, []);
      if (Array.isArray(users)) {
        const idx = users.findIndex((u) => u.nick === oldNick);
        if (idx !== -1) {
          users[idx].nick = newNick;
          users[idx].avatar = user.avatar;
          writeJSON(LS_USERS, users);
        }
      }

      renderProfile();
      closeModal(editModal);
      showToast('Профиль обновлён');
    });
  }

  /* ============================================================
     МОДАЛКА НАСТРОЕК
     ============================================================ */

  function openSettingsModal() {
    updateVolumeUI();
    applyBgMusicVolume();

    adminCodeInput.value = '';
    adminStatus.textContent = '';

    openModal(settingsModal);
  }

  function bindSettingsModal() {
    settingsBtn.addEventListener('click', openSettingsModal);
    bindVolumeSliders();

    adminCodeBtn.addEventListener('click', () => {
      const code = adminCodeInput.value.trim();

      if (code !== ADMIN_CODE) {
        adminStatus.textContent = 'Неверный код доступа. Попробуйте ещё раз.';
        adminStatus.style.color = '#ff8a90';
        showToast('Неверный код', true);
        return;
      }

      const user = getCurrentUser() || {};
      user.role = 'admin';
      saveCurrentUser(user);

      renderProfile();

      adminStatus.textContent = 'Права администратора активированы!';
      adminStatus.style.color = '#7dffb0';
      showToast('Роль «Администратор» активирована!');

      adminCodeInput.value = '';
    });
  }

  /* ============================================================
     МОДАЛКА «МОИ РАБОТЫ»
     ============================================================ */

  function bindWorksModal() {
    myWorksBtn.addEventListener('click', () => openModal(worksModal));
  }

  /* ============================================================
     ЗАКРЫТИЕ МОДАЛОК
     ============================================================ */

  function bindCloseButtons() {
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modalId = btn.dataset.close;
        const modal = document.getElementById(modalId);
        closeModal(modal);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllModals();
      }
    });
  }

  /* ============================================================
     ИНИЦИАЛИЗАЦИЯ
     ============================================================ */

  function init() {
    renderProfile();
    bindEditModal();
    bindSettingsModal();
    applyBgMusicVolume();
    bindWorksModal();
    bindCloseButtons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();