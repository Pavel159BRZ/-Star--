/* ============================================================
   ОБЩИЙ СКРИПТ ДЛЯ ВСЕХ ВНУТРЕННИХ СТРАНИЦ
   1. Подсветка активного пункта меню.
   2. Фоновая музыка с кнопкой управления в шапке.
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     1. ПОДСВЕТКА АКТИВНОЙ СТРАНИЦЫ В НАВИГАЦИИ
     ============================================================ */

  function getCurrentPage() {
    const path = window.location.pathname;
    const lastSegment = path.substring(path.lastIndexOf('/') + 1);
    return lastSegment || 'main_menu.html';
  }

  function highlightActiveLink() {
    const currentPage = getCurrentPage();
    const navLinks = document.querySelectorAll('.site-nav .nav-link');

    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      const linkPage = href.substring(href.lastIndexOf('/') + 1);

      const isHomeLink =
        linkPage === 'main_menu.html' || linkPage === 'index.html';

      const isHomeCurrent =
        currentPage === 'main_menu.html' ||
        currentPage === 'index.html' ||
        currentPage === '';

      let isActive = false;

      if (isHomeLink && isHomeCurrent) {
        isActive = true;
      } else if (!isHomeLink && linkPage === currentPage) {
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

  // Единый аудио-объект на всю страницу.
  // Создаётся один раз, чтобы не плодить дубликаты при кликах.
  const bgAudio = new Audio('sounds/background_music.mp3');
  bgAudio.loop = true;        // зациклено
  bgAudio.volume = 0.35;      // 35% — комфортная громкость
  bgAudio.preload = 'auto';   // подгружаем заранее

  // Флаг: сейчас музыка должна играть или нет.
  // Берём из LocalStorage, чтобы пережить переходы между страницами.
  let musicShouldPlay = localStorage.getItem('bgMusicPlaying') === 'true';

  /**
   * Проверяет, авторизован ли пользователь.
   * Считаем авторизованным, если в LocalStorage есть cosmo_current_user.
   */
  function isUserAuthorized() {
    return !!localStorage.getItem('cosmo_current_user');
  }

  /**
   * Создаёт кнопку управления звуком в шапке сайта.
   * Возвращает созданный элемент или null, если шапки нет.
   */
  function createSoundToggle() {
    const header = document.querySelector('.site-header');
    if (!header) return null;

    // Если кнопка уже есть — не создаём вторую
    let btn = header.querySelector('.sound-toggle');
    if (btn) return btn;

    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sound-toggle';
    btn.setAttribute('aria-label', 'Управление звуком');
    btn.textContent = musicShouldPlay ? '🔊' : '🔇';

    // Клик по кнопке: пауза / возобновление
    btn.addEventListener('click', (e) => {
      // Останавливаем всплытие, чтобы не срабатывал общий
      // обработчик клика по документу (он включает музыку)
      e.stopPropagation();

      if (musicShouldPlay) {
        // Было включено — выключаем
        bgAudio.pause();
        musicShouldPlay = false;
        localStorage.setItem('bgMusicPlaying', 'false');
        btn.textContent = '🔇';
        btn.classList.add('is-muted');
      } else {
        // Было выключено — включаем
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

  /**
   * Пытается запустить музыку, если пользователь авторизован
   * и флаг bgMusicPlaying === 'true'.
   * Возвращает true, если воспроизведение реально началось.
   */
  function tryPlayMusic() {
    if (!isUserAuthorized()) return false;
    if (!musicShouldPlay) return false;
    if (!bgAudio.paused) return true; // уже играет

    const playPromise = bgAudio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          // Воспроизведение пошло — обновим иконку, если она есть
          const btn = document.querySelector('.sound-toggle');
          if (btn) {
            btn.textContent = '🔊';
            btn.classList.remove('is-muted');
          }
        })
        .catch((err) => {
          // Браузер заблокировал автовоспроизведение.
          // Это нормально — включим при первом клике пользователя.
          console.warn('Автовоспроизведение заблокировано до клика:', err);
        });
    }
    return false;
  }

  /**
   * Обработчик первого клика по странице.
   * Если музыка ещё не играет, а должна — запускаем.
   * После успешного запуска обработчик снимается.
   */
  function onFirstUserClick() {
    if (!isUserAuthorized() || !musicShouldPlay) {
      // Пользователь не авторизован или музыка выключена —
      // снимаем обработчик, он больше не нужен
      document.removeEventListener('click', onFirstUserClick);
      return;
    }

    const playPromise = bgAudio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          // Успех — обновим иконку и снимем обработчик
          const btn = document.querySelector('.sound-toggle');
          if (btn) {
            btn.textContent = '🔊';
            btn.classList.remove('is-muted');
          }
          document.removeEventListener('click', onFirstUserClick);
        })
        .catch((err) => {
          // Всё ещё блокируется — оставляем обработчик,
          // следующий клик попробует снова
          console.warn('Музыка всё ещё заблокирована:', err);
        });
    }
  }

  /**
   * Инициализация музыки и кнопки управления.
   * Запускается после DOMContentLoaded, чтобы шапка уже была в DOM.
   */
  function initMusic() {
    // Создаём кнопку в шапке
    createSoundToggle();

    // Сразу пытаемся включить музыку (может не сработать
    // из-за блокировки автовоспроизведения)
    tryPlayMusic();

    // На случай блокировки — включаем при первом клике
    document.addEventListener('click', onFirstUserClick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMusic);
  } else {
    initMusic();
  }

})();