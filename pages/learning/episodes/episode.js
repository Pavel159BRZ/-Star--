/* ============================================================
   episode.js — общий скрипт всех страниц эпизодов
   Файл: pages/learning/episodes/episode.js

   Функции:
   1. Кастомный аудиоплеер (play/pause, прогресс, перемотка,
      пауза фоновой музыки при воспроизведении эпизода).
   2. Сохранение пройденного эпизода в LocalStorage.completedEpisodes
      при клике на «Далее» / «Вернуться к уровням».
   3. Громкость озвучки из настроек Борт-журнала (voiceoverVolume).
   ============================================================ */

(function () {
  'use strict';

  var LS_EPISODES = 'completedEpisodes';

  /* ============================================================
     1. ОПРЕДЕЛЕНИЕ ID ТЕКУЩЕГО ЭПИЗОДА
     ============================================================ */

  function getCurrentEpisodeId() {
    var path = window.location.pathname;
    var file = path.substring(path.lastIndexOf('/') + 1);
    var match = file.match(/^(episode_\d+_\d+)\.html$/i);
    return match ? match[1] : null;
  }

  function markEpisodeCompleted(episodeId) {
    if (!episodeId) return;
    try {
      var raw = localStorage.getItem(LS_EPISODES);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) arr = [];
      if (arr.indexOf(episodeId) === -1) {
        arr.push(episodeId);
        localStorage.setItem(LS_EPISODES, JSON.stringify(arr));
        console.log('Эпизод отмечен как пройденный:', episodeId);
      }
    } catch (e) {
      console.warn('Не удалось сохранить прогресс эпизода', e);
    }
  }

  /* ============================================================
     2. АУДИОПЛЕЕР
     ============================================================ */

  var audio = null;
  var playBtn = null;
  var progress = null;
  var timeEl = null;

  var ICON_PLAY  = '../../../images/voice-over/play.png';
  var ICON_PAUSE = '../../../images/voice-over/pause.png';

  /**
   * Читает громкость озвучки из настроек Борт-журнала (0..100).
   * По умолчанию — 50.
   */
  function getStoredVoiceoverVolume() {
    try {
      var raw = localStorage.getItem('voiceoverVolume');
      var n = parseInt(raw, 10);
      return Number.isFinite(n) && n >= 0 && n <= 100 ? n : 50;
    } catch (e) {
      return 50;
    }
  }

  function pauseBackgroundMusic() {
    if (window.bgMusic && typeof window.bgMusic.pause === 'function') {
      try { window.bgMusic.pause(); } catch (e) {}
    }
    var candidates = document.querySelectorAll(
      'audio#bg-music, audio.bg-music, audio[data-bg-music], audio[autoplay]'
    );
    candidates.forEach(function (a) {
      if (!a.paused) {
        try { a.pause(); } catch (e) {}
      }
    });
  }

  function resumeBackgroundMusic() {
    if (window.bgMusic && typeof window.bgMusic.play === 'function') {
      try {
        var p = window.bgMusic.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      } catch (e) {}
    }
    var candidates = document.querySelectorAll(
      'audio#bg-music, audio.bg-music, audio[data-bg-music], audio[autoplay]'
    );
    candidates.forEach(function (a) {
      try {
        var p = a.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      } catch (e) {}
    });
  }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' + s : s);
  }

  function updateProgressUI() {
    if (!audio || !progress) return;
    var duration = audio.duration;
    if (!isFinite(duration) || duration <= 0) {
      progress.value = 0;
    } else {
      progress.value = (audio.currentTime / duration) * 100;
    }
    if (timeEl) {
      timeEl.textContent =
        formatTime(audio.currentTime) + ' / ' + formatTime(duration);
    }
  }

  function setPlayIcon(isPlaying) {
    if (!playBtn) return;
    var img = playBtn.querySelector('img');
    if (img) {
      img.src = isPlaying ? ICON_PAUSE : ICON_PLAY;
    }
  }

  function initAudioPlayer() {
    audio = document.getElementById('episode-audio');
    playBtn = document.getElementById('play-pause-btn');
    progress = document.getElementById('audio-progress');
    timeEl = document.getElementById('audio-time');

    if (!audio || !playBtn || !progress) return;

    // Применяем сохранённую громкость озвучки
    audio.volume = getStoredVoiceoverVolume() / 100;

    playBtn.addEventListener('click', function () {
      if (audio.paused) {
        // Перечитываем актуальную громкость озвучки
        audio.volume = getStoredVoiceoverVolume() / 100;

        // Ставим фоновую музыку на паузу, запускаем эпизод
        pauseBackgroundMusic();
        var p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function (err) {
            console.warn('Не удалось запустить аудио эпизода:', err);
          });
        }
        setPlayIcon(true);
      } else {
        audio.pause();
        setPlayIcon(false);
        resumeBackgroundMusic();
      }
    });

    audio.addEventListener('timeupdate', updateProgressUI);

    progress.addEventListener('input', function () {
      if (!audio.duration || !isFinite(audio.duration)) return;
      audio.currentTime = (progress.value / 100) * audio.duration;
    });

    audio.addEventListener('ended', function () {
      setPlayIcon(false);
      progress.value = 0;
      resumeBackgroundMusic();
    });

    audio.addEventListener('loadedmetadata', updateProgressUI);

    audio.addEventListener('pause', function () {
      setPlayIcon(false);
    });
    audio.addEventListener('play', function () {
      setPlayIcon(true);
    });
  }

  /* ============================================================
     3. НИЖНИЕ КНОПКИ — СОХРАНЕНИЕ ПРОГРЕССА ПЕРЕД ПЕРЕХОДОМ
     ============================================================ */

  function bindCompletionButtons() {
    var episodeId = getCurrentEpisodeId();

    var nextBtn = document.getElementById('next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', function (event) {
        markEpisodeCompleted(episodeId);

        var href = nextBtn.getAttribute('href');
        var dataHref = nextBtn.getAttribute('data-href');
        if (!href && dataHref) {
          event.preventDefault();
          window.location.href = dataHref;
        }
      });
    }

    var backBtn = document.getElementById('back-to-levels');
    if (backBtn) {
      backBtn.addEventListener('click', function (event) {
        markEpisodeCompleted(episodeId);

        var href = backBtn.getAttribute('href');
        if (!href) {
          event.preventDefault();
          window.location.href = '../learning.html';
        }
      });
    }

    window.addEventListener('beforeunload', function () {
      markEpisodeCompleted(episodeId);
    });
  }

  /* ============================================================
     4. ИНИЦИАЛИЗАЦИЯ
     ============================================================ */

  function init() {
    initAudioPlayer();
    bindCompletionButtons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();