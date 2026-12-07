/* ============================================================
   ОБЩИЙ СКРИПТ ДЛЯ ВСЕХ ВНУТРЕННИХ СТРАНИЦ
   Лежит в корне, подключается из pages/<раздел>/ через ../../main.js
   и из pages/learning/episodes/ через ../../../main.js
   1. Подсветка активного пункта меню.
   2. Фоновая музыка с кнопкой управления в шапке.
   3. Громкость фоновой музыки из настроек Борт-журнала.
   ВАЖНО: этот скрипт НЕ изменяет href у ссылок в меню.
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     1. ПОДСВЕТКА АКТИВНОЙ СТРАНИЦЫ В НАВИГАЦИИ
     ============================================================ */

  function getCurrentPath() {
    return (window.location.pathname || '').toLowerCase();
  }

  function isLearningPath(path) {
    return path.includes('learning') ||
           path.includes('episodes') ||
           path.includes('quizzes');
  }

  function highlightActiveLink() {
    const path = getCurrentPath();
    const currentFile = path.substring(path.lastIndexOf('/') + 1);
    const navLinks = document.querySelectorAll('.site-nav .nav-link');

    navLinks.forEach((link) => {
      const href = (link.getAttribute('href') || '').toLowerCase();
      const linkFile = href.substring(href.lastIndexOf('/') + 1);

      const isHomeLink =
        linkFile === 'main_menu.html' || linkFile === 'index.html';
      const isLearningLink = linkFile === 'learning.html';

      const isHomeCurrent =
        currentFile === 'main_menu.html' ||
        currentFile === 'index.html' ||
        currentFile === '';

      let isActive = false;

      if (isHomeLink && isHomeCurrent) {
        isActive = true;
      } else if (isLearningLink && isLearningPath(path)) {
        isActive = true;
      } else if (!isHomeLink && !isLearningLink && linkFile === currentFile) {
        isActive = true;
      }

      link.classList.toggle('active', isActive);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', highlightActiveLink);
  } else {
    highlightActiveLink();
  }


  /* ============================================================
     2. ФОНОВАЯ МУЗЫКА
     ============================================================ */

  const scriptSrc = document.currentScript ? document.currentScript.src : '';
  const projectRoot = scriptSrc
    ? scriptSrc.substring(0, scriptSrc.lastIndexOf('/') + 1)
    : '';

  const bgAudio = new Audio(projectRoot + 'sounds/background_music.mp3');
  bgAudio.loop = true;
  bgAudio.preload = 'auto';

  // Громкость берём из настроек Борт-журнала (ключ bgMusicVolume), по умолчанию 50%
  function getBgVolume() {
    try {
      var stored = parseInt(localStorage.getItem('bgMusicVolume'), 10);
      return (Number.isFinite(stored) ? stored : 50) / 100;
    } catch (e) {
      return 0.5;
    }
  }

  bgAudio.volume = getBgVolume();

  let musicShouldPlay = localStorage.getItem('bgMusicPlaying') === 'true';

  function isUserAuthorized() {
    return !!localStorage.getItem('cosmo_current_user');
  }

  function createSoundToggle() {
    const header = document.querySelector('.site-header');
    if (!header) return null;

    let btn = header.querySelector('.sound-toggle');
    if (btn) return btn;

    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sound-toggle';
    btn.setAttribute('aria-label', 'Управление звуком');
    btn.textContent = musicShouldPlay ? '🔊' : '🔇';

    btn.addEventListener('click', (e) => {
      e.stopPropagation();

      if (musicShouldPlay) {
        bgAudio.pause();
        musicShouldPlay = false;
        localStorage.setItem('bgMusicPlaying', 'false');
        btn.textContent = '🔇';
        btn.classList.add('is-muted');
      } else {
        bgAudio.volume = getBgVolume();
        bgAudio.play()
          .then(() => {
            musicShouldPlay = true;
            localStorage.setItem('bgMusicPlaying', 'true');
            btn.textContent = '🔊';
            btn.classList.remove('is-muted');
          })
          .catch((err) => {
            console.warn('Не удалось включить музыку:', err);
          });
      }
    });

    header.appendChild(btn);
    return btn;
  }

  function tryPlayMusic() {
    if (!isUserAuthorized()) return false;
    if (!musicShouldPlay) return false;
    if (!bgAudio.paused) return true;

    bgAudio.volume = getBgVolume();

    const playPromise = bgAudio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          const btn = document.querySelector('.sound-toggle');
          if (btn) {
            btn.textContent = '🔊';
            btn.classList.remove('is-muted');
          }
        })
        .catch((err) => {
          console.warn('Автовоспроизведение заблокировано до клика:', err);
        });
    }
    return false;
  }

  function onFirstUserClick() {
    if (!isUserAuthorized() || !musicShouldPlay) {
      document.removeEventListener('click', onFirstUserClick);
      return;
    }

    bgAudio.volume = getBgVolume();

    const playPromise = bgAudio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          const btn = document.querySelector('.sound-toggle');
          if (btn) {
            btn.textContent = '🔊';
            btn.classList.remove('is-muted');
          }
          document.removeEventListener('click', onFirstUserClick);
        })
        .catch((err) => {
          console.warn('Музыка всё ещё заблокирована:', err);
        });
    }
  }

  function initMusic() {
    createSoundToggle();
    tryPlayMusic();
    document.addEventListener('click', onFirstUserClick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMusic);
  } else {
    initMusic();
  }


  /* ============================================================
     3. ПУБЛИЧНЫЙ API ДЛЯ УПРАВЛЕНИЯ ГРОМКОСТЬЮ ФОНОВОЙ МУЗЫКИ
     ============================================================ */
  window.bgMusic = {
    setVolume: function (percent) {
      var v = Math.max(0, Math.min(100, parseInt(percent, 10) || 0)) / 100;
      bgAudio.volume = v;
    },
    getVolume: function () {
      return Math.round(bgAudio.volume * 100);
    },
    pause: function () { bgAudio.pause(); },
    play: function () {
      bgAudio.volume = getBgVolume();
      return bgAudio.play();
    },
    element: bgAudio
  };

  /* ============================================================
     4. ГЛОБАЛЬНАЯ ФУНКЦИЯ МГНОВЕННОГО ИЗМЕНЕНИЯ ГРОМКОСТИ
     ============================================================ */
  window.updateBgMusicVolume = function (val) {
    var v = Math.max(0, Math.min(100, parseInt(val, 10) || 0)) / 100;

    // Основной трек из main.js
    if (typeof bgAudio !== 'undefined' && bgAudio) {
      bgAudio.volume = v;
    }

    // Через публичный API (если используется)
    if (window.bgMusic) {
      if (window.bgMusic.element) {
        window.bgMusic.element.volume = v;
      }
      if (typeof window.bgMusic.setVolume === 'function') {
        window.bgMusic.setVolume(v * 100);
      }
    }

    // Фолбэк: любой <audio id="bg-music">
    var el = document.querySelector('audio#bg-music, audio.bg-music, audio[data-bg-music]');
    if (el) el.volume = v;
  };

  // Применяем сохранённую громкость при загрузке
  (function applyInitialBgVolume() {
    try {
      var stored = parseInt(localStorage.getItem('bgMusicVolume'), 10);
      var v = Number.isFinite(stored) ? stored : 50;
      window.updateBgMusicVolume(v);
    } catch (e) { /* ignore */ }
  })();

})();