/* ============================================================
   learning.js — логика линейного прогресса страницы «Обучение»
   ============================================================
   Ключи LocalStorage:
     completedEpisodes — массив ID пройденных эпизодов
     passedQuizzes     — массив ID сданных квизов
     finalExamPassed   — 'true', если финальный экзамен сдан

   Иконки справа:
     - lock.png  → закрытый уровень / закрытый квиз / закрытый экзамен
     - cup.png   → ПРОЙДЕННЫЙ эпизод / ПРОЙДЕННЫЙ квиз / СДАННЫЙ экзамен
     - arrow.png → открытый (разворачиваемый) уровень
     - (ничего)  → открытый, но ещё НЕ пройденный эпизод / квиз / экзамен
   ============================================================ */

(function () {
  "use strict";

  var EPISODES_PER_LEVEL = 3;
  var TOTAL_LEVELS = 5;

  var LS_EPISODES = "completedEpisodes";
  var LS_QUIZZES  = "passedQuizzes";
  var LS_FINAL    = "finalExamPassed";

  var ICON_LOCK  = "../../images/learning_page/lock.png";
  var ICON_CUP   = "../../images/learning_page/cup.png";
  var ICON_ARROW = "../../images/learning_page/arrow.png";

  /* ---------- LocalStorage ---------- */

  function readArray(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn("LocalStorage: не удалось прочитать", key, e);
      return [];
    }
  }

  function addUnique(key, value) {
    var arr = readArray(key);
    if (arr.indexOf(value) === -1) {
      arr.push(value);
      try {
        localStorage.setItem(key, JSON.stringify(arr));
      } catch (e) {
        console.warn("LocalStorage: не удалось записать", key, e);
      }
    }
    return arr;
  }

  /* ---------- Проверка прогресса ---------- */

  function areEpisodesDone(level, completedEpisodes) {
    for (var i = 1; i <= EPISODES_PER_LEVEL; i++) {
      var id = "episode_" + level + "_" + i;
      if (completedEpisodes.indexOf(id) === -1) return false;
    }
    return true;
  }

  function isEpisodeDone(episodeId, completedEpisodes) {
    return completedEpisodes.indexOf(episodeId) !== -1;
  }

  function isQuizPassed(level, passedQuizzes) {
    return passedQuizzes.indexOf("quiz_level_" + level) !== -1;
  }

  function isLevelUnlocked(level, passedQuizzes) {
    if (level === 1) return true;
    return isQuizPassed(level - 1, passedQuizzes);
  }

  function isQuizUnlocked(level, completedEpisodes) {
    return areEpisodesDone(level, completedEpisodes);
  }

  function isFinalUnlocked(passedQuizzes) {
    return isQuizPassed(TOTAL_LEVELS, passedQuizzes);
  }

  function isFinalPassed() {
    try {
      return localStorage.getItem(LS_FINAL) === "true";
    } catch (e) {
      return false;
    }
  }

  /* ---------- Управление иконками ---------- */

  /**
   * Удаляет старые иконки внутри контейнера и вставляет нужную.
   * iconType: "lock" | "cup" | "arrow" | null (ничего не вставлять)
   */
  function setIcon(container, iconType) {
    var oldIcons = container.querySelectorAll(".lock-icon, .cup-icon, .level-arrow");
    oldIcons.forEach(function (el) { el.remove(); });

    if (iconType === "lock") {
      var lock = document.createElement("img");
      lock.className = "lock-icon";
      lock.src = ICON_LOCK;
      lock.alt = "Заблокировано";
      container.appendChild(lock);
    } else if (iconType === "cup") {
      var cup = document.createElement("img");
      cup.className = "cup-icon";
      cup.src = ICON_CUP;
      cup.alt = "Пройдено";
      container.appendChild(cup);
    } else if (iconType === "arrow") {
      var arrow = document.createElement("img");
      arrow.className = "level-arrow";
      arrow.src = ICON_ARROW;
      arrow.alt = "";
      arrow.setAttribute("aria-hidden", "true");
      container.appendChild(arrow);
    }
  }

  /* ---------- Применение состояния ---------- */

  function applyProgress() {
    var completedEpisodes = readArray(LS_EPISODES);
    var passedQuizzes     = readArray(LS_QUIZZES);

    for (var level = 1; level <= TOTAL_LEVELS; level++) {
      var block = document.getElementById("level-" + level);
      if (!block) continue;

      var header  = block.querySelector(".level-header");
      var content = block.querySelector(".level-content");

      var levelOpen = isLevelUnlocked(level, passedQuizzes);

      /* --- Состояние уровня --- */
      if (levelOpen) {
        block.classList.remove("locked");
        if (header) {
          header.disabled = false;
          header.removeAttribute("aria-disabled");
          setIcon(header, "arrow");
        }
      } else {
        block.classList.add("locked");
        if (header) {
          header.disabled = true;
          header.setAttribute("aria-disabled", "true");
          setIcon(header, "lock");
        }
        if (content) content.hidden = true;
        if (header) header.setAttribute("aria-expanded", "false");
        block.classList.remove("open");
      }

      /* --- Состояние квиза --- */
      var quizLink = block.querySelector(".quiz-link");
      if (quizLink) {
        var quizOpen   = levelOpen && isQuizUnlocked(level, completedEpisodes);
        var quizPassed = isQuizPassed(level, passedQuizzes);

        if (quizOpen) {
          quizLink.classList.remove("locked");
          quizLink.removeAttribute("aria-disabled");
          quizLink.setAttribute(
            "href",
            "quizzes/quiz_level_" + level + "/quiz_level_" + level + ".html"
          );
          setIcon(quizLink, quizPassed ? "cup" : null);
        } else {
          quizLink.classList.add("locked");
          quizLink.setAttribute("aria-disabled", "true");
          quizLink.setAttribute("href", "javascript:void(0)");
          setIcon(quizLink, "lock");
        }
      }

      /* --- Состояние эпизодов --- */
      var episodeLinks = block.querySelectorAll(".episode-link");
      episodeLinks.forEach(function (ep) {
        var epId   = ep.getAttribute("data-episode-id");
        var epDone = epId ? isEpisodeDone(epId, completedEpisodes) : false;

        if (levelOpen) {
          ep.classList.remove("locked");
          ep.removeAttribute("aria-disabled");
          if (epId) {
            var parts = epId.split("_");
            ep.setAttribute(
              "href",
              "episodes/episode_" + parts[1] + "_" + parts[2] + ".html"
            );
          }
          setIcon(ep, epDone ? "cup" : null);
        } else {
          ep.classList.add("locked");
          ep.setAttribute("aria-disabled", "true");
          ep.setAttribute("href", "javascript:void(0)");
          setIcon(ep, "lock");
        }
      });
    }

    /* --- Финальный экзамен --- */
    var finalBlock = document.querySelector(".final-exam");
    if (finalBlock) {
      var finalUnlocked = isFinalUnlocked(passedQuizzes);
      var finalPassed   = isFinalPassed();

      if (!finalUnlocked) {
        // Заблокирован — замок
        finalBlock.classList.add("locked");
        finalBlock.setAttribute("aria-disabled", "true");
        finalBlock.setAttribute("href", "javascript:void(0)");
        setIcon(finalBlock, "lock");
      } else {
        // Разблокирован
        finalBlock.classList.remove("locked");
        finalBlock.removeAttribute("aria-disabled");
        finalBlock.setAttribute("href", "final_exam/final_exam.html");

        if (finalPassed) {
          // Экзамен сдан — кубок
          setIcon(finalBlock, "cup");
        } else {
          // Разблокирован, но не сдан — БЕЗ иконки
          setIcon(finalBlock, null);
        }
      }
    }
  }

  /* ---------- Аккордеон ---------- */

  function bindAccordions() {
    var headers = document.querySelectorAll(".level-header");
    headers.forEach(function (header) {
      header.addEventListener("click", function (event) {
        var block = header.closest(".level-block");
        if (!block || block.classList.contains("locked")) {
          event.preventDefault();
          return;
        }

        var content = block.querySelector(".level-content");
        if (!content) return;

        var expanded = header.getAttribute("aria-expanded") === "true";
        header.setAttribute("aria-expanded", String(!expanded));
        content.hidden = expanded;
        block.classList.toggle("open", !expanded);
      });
    });
  }

  /* ---------- Блокировка кликов по .locked ---------- */

  function bindLockedGuard() {
    document.addEventListener("click", function (event) {
      var target = event.target.closest(".locked");
      if (target) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);
  }

  /* ---------- Инициализация ---------- */

  function init() {
    applyProgress();
    bindAccordions();
    bindLockedGuard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  /* ---------- Публичный API ---------- */

  window.LearningProgress = {
    addCompletedEpisode: function (id) { return addUnique(LS_EPISODES, id); },
    addPassedQuiz:       function (id) { return addUnique(LS_QUIZZES, id); },
    markFinalPassed:     function () {
      try { localStorage.setItem(LS_FINAL, "true"); } catch (e) {}
    },
    refresh:             applyProgress
  };
})();