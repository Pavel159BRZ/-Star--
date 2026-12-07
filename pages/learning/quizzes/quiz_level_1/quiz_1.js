/* ============================================================
   КВИЗ УРОВНЯ 1 — ЛОГИКА
   Файл: pages/learning/quizzes/quiz_level_1/quiz_1.js
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     КОНСТАНТЫ
     ============================================================ */
  const TOTAL_STEPS = 5;

  const QUIZZES_KEY = 'passedQuizzes';
  const CURRENT_USER_KEY = 'cosmo_current_user';
  const USERS_KEY = 'cosmo_users';

  const QUIZ_ID = 'quiz_level_1';

  const REWARD_EXP = 100;
  const PASS_SCORE = 3;

  const CHOICE_ANSWERS = {
    2: 'b',
    3: 'c',
    4: 'b'
  };

  const ATMOSPHERE_ORDER = ['0', '1', '2', '3', '4'];

  /* ============================================================
     СОСТОЯНИЕ
     ============================================================ */
  const state = {
    currentStep: 1,
    correctCount: 0,
    stepChecked: {},
    stepCorrect: {},
  };

  /* ============================================================
     ССЫЛКИ НА DOM
     ============================================================ */
  const quizSteps = document.querySelectorAll('.quiz-step');
  const progressFill = document.getElementById('quizProgressFill');
  const progressText = document.getElementById('quizProgressText');

  /* ============================================================
     ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
     ============================================================ */

  function showStep(step) {
    quizSteps.forEach((section) => {
      section.classList.toggle('hidden', section.id !== 'step-' + step);
    });
    updateProgress(step);
  }

  function updateProgress(step) {
    if (step === 'final') {
      if (progressFill) progressFill.style.width = '100%';
      if (progressText) progressText.textContent = 'Миссия завершена!';
      return;
    }
    const percent = (step / TOTAL_STEPS) * 100;
    if (progressFill) progressFill.style.width = percent + '%';
    if (progressText) progressText.textContent = `Задание ${step} из ${TOTAL_STEPS}`;
  }

  function setFeedback(step, message, type) {
    const el = document.getElementById('feedback-' + step);
    if (!el) return;
    el.textContent = message;
    el.classList.remove('ok', 'err');
    if (type === 'ok') el.classList.add('ok');
    if (type === 'err') el.classList.add('err');
  }

  function lockChoiceButtons(step) {
    const list = document.querySelector(`.choice-list[data-step="${step}"]`);
    if (!list) return;
    list.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.disabled = true;
    });
  }

  function setActionNext(step) {
    const btn = document.querySelector(`.btn-quiz-action[data-step="${step}"]`);
    if (!btn) return;
    btn.textContent = 'Далее →';
    btn.dataset.action = 'next';
  }

  /* ============================================================
     СОХРАНЕНИЕ ПРОГРЕССА КВИЗА
     ============================================================ */

  function saveQuizProgress() {
    try {
      const raw = localStorage.getItem(QUIZZES_KEY);
      let passed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(passed)) passed = [];

      if (passed.indexOf(QUIZ_ID) === -1) {
        passed.push(QUIZ_ID);
      }
      localStorage.setItem(QUIZZES_KEY, JSON.stringify(passed));

      const userRaw = localStorage.getItem(CURRENT_USER_KEY);
      if (userRaw) {
        const user = JSON.parse(userRaw);
        user.exp = (user.exp || 0) + REWARD_EXP;
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));

        const usersRaw = localStorage.getItem(USERS_KEY);
        if (usersRaw) {
          const users = JSON.parse(usersRaw);
          const idx = users.findIndex((u) => u.nick === user.nick);
          if (idx !== -1) {
            users[idx].exp = (users[idx].exp || 0) + REWARD_EXP;
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
          }
        }
      }

      console.log('Квиз сдан:', QUIZ_ID, '→ passedQuizzes =', passed);
      return true;
    } catch (e) {
      console.warn('Не удалось сохранить прогресс квиза:', e);
      return false;
    }
  }

  /* ============================================================
     ЗАДАНИЕ 1 — ПЕРЕМЕЩЕНИЕ ПЛАНЕТ (без клонирования)
     ============================================================ */

  let selectedPlanet = null;

  function returnPlanetToList(planet) {
    const list = document.getElementById('matchPlanets');
    if (!list || !planet) return;

    planet.classList.remove('selected', 'dragging', 'placed');
    planet.setAttribute('draggable', 'true');
    planet.style.cursor = '';

    list.appendChild(planet);
  }

  function areAllZonesFilled() {
    const zones = document.querySelectorAll('.drop-zone');
    if (!zones.length) return false;

    const answers = new Set();
    let filled = 0;

    zones.forEach((zone) => {
      const chip = zone.querySelector('.planet-chip');
      if (chip) {
        filled++;
        answers.add(chip.dataset.answer);
      }
    });

    return filled === zones.length && answers.size === zones.length;
  }

  function updateCheckButtonForStep1() {
    const btn = document.querySelector('.btn-quiz-action[data-step="1"]');
    if (!btn) return;
    if (state.stepChecked && state.stepChecked[1]) {
      btn.disabled = true;
      return;
    }
    btn.disabled = !areAllZonesFilled();
  }

  function placePlanetInZone(planet, zone) {
    if (!planet || !zone) return;

    const existing = zone.querySelector('.planet-chip');
    if (existing && existing !== planet) {
      returnPlanetToList(existing);
    }

    planet.classList.remove('selected', 'dragging');
    planet.setAttribute('draggable', 'true');
    planet.style.cursor = 'pointer';

    // Физически переносим планету в зону
    zone.appendChild(planet);

    // Помечаем как «положенную» (CSS не скрывает — display: inline-flex)
    planet.classList.add('placed');

    if (selectedPlanet === planet) selectedPlanet = null;

    updateCheckButtonForStep1();
  }

  function initMatchTask() {
    const planets = document.querySelectorAll('.planet-chip');
    const dropZones = document.querySelectorAll('.drop-zone');

    planets.forEach((planet) => {
      planet.addEventListener('dragstart', (e) => {
        if (state.stepChecked && state.stepChecked[1]) {
          e.preventDefault();
          return;
        }
        e.dataTransfer.setData('text/plain', planet.dataset.answer);
        e.dataTransfer.effectAllowed = 'move';
        planet.classList.add('dragging');
      });

      planet.addEventListener('dragend', () => {
        planet.classList.remove('dragging');
      });

      planet.addEventListener('click', (e) => {
        if (state.stepChecked && state.stepChecked[1]) return;

        const parentZone = planet.closest('.drop-zone');
        if (parentZone) {
          e.stopPropagation();
          returnPlanetToList(planet);
          updateCheckButtonForStep1();
          return;
        }

        if (selectedPlanet === planet) {
          planet.classList.remove('selected');
          selectedPlanet = null;
        } else {
          if (selectedPlanet) selectedPlanet.classList.remove('selected');
          selectedPlanet = planet;
          planet.classList.add('selected');
        }
      });
    });

    dropZones.forEach((zone) => {
      zone.addEventListener('dragover', (e) => {
        if (state.stepChecked && state.stepChecked[1]) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        zone.classList.add('drag-over');
      });

      zone.addEventListener('dragleave', () => {
        zone.classList.remove('drag-over');
      });

      zone.addEventListener('drop', (e) => {
        if (state.stepChecked && state.stepChecked[1]) return;
        e.preventDefault();
        zone.classList.remove('drag-over');

        const answer = e.dataTransfer.getData('text/plain');
        if (!answer) return;

        const source = document.querySelector(
          `.planet-chip[data-answer="${answer}"]`
        );
        if (!source) return;

        placePlanetInZone(source, zone);
      });

      zone.addEventListener('click', (e) => {
        if (state.stepChecked && state.stepChecked[1]) return;

        if (e.target.closest('.planet-chip')) return;

        if (!selectedPlanet) return;

        placePlanetInZone(selectedPlanet, zone);
        selectedPlanet = null;
      });
    });

    updateCheckButtonForStep1();
  }

  function checkMatchTask() {
    const dropZones = document.querySelectorAll('.drop-zone');
    let allFilled = true;
    let allCorrect = true;

    dropZones.forEach((zone) => {
      const chip = zone.querySelector('.planet-chip');
      zone.classList.remove('correct', 'wrong');

      if (!chip) {
        allFilled = false;
        return;
      }

      if (chip.dataset.answer === zone.dataset.correct) {
        zone.classList.add('correct');
      } else {
        zone.classList.add('wrong');
        allCorrect = false;
      }
    });

    if (!allFilled) {
      setFeedback(1, 'Сначала распредели все планеты по описаниям.', 'err');
      return false;
    }

    if (allCorrect) {
      setFeedback(1, 'Отлично! Все планеты на своих местах.', 'ok');
      return true;
    }

    setFeedback(1, 'Есть ошибки. Проверь красные блоки.', 'err');
    return false;
  }

  /* ============================================================
     ЗАДАНИЯ 2–4 — ВИКТОРИНА
     ============================================================ */
  function initChoiceTasks() {
    [2, 3, 4].forEach((step) => {
      const list = document.querySelector(`.choice-list[data-step="${step}"]`);
      if (!list) return;

      const buttons = list.querySelectorAll('.choice-btn');
      const actionBtn = document.querySelector(
        `.btn-quiz-action[data-step="${step}"]`
      );

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.stepChecked[step]) return;
          buttons.forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
          if (actionBtn) actionBtn.disabled = false;
        });
      });
    });
  }

  function checkChoiceTask(step) {
    const list = document.querySelector(`.choice-list[data-step="${step}"]`);
    if (!list) return false;

    const buttons = list.querySelectorAll('.choice-btn');
    const selected = list.querySelector('.choice-btn.selected');

    if (!selected) {
      setFeedback(step, 'Выбери один вариант ответа.', 'err');
      return false;
    }

    const correct = CHOICE_ANSWERS[step];

    buttons.forEach((btn) => {
      btn.classList.remove('correct', 'wrong');
      if (btn.dataset.choice === correct) {
        btn.classList.add('correct');
      }
      if (btn === selected && btn.dataset.choice !== correct) {
        btn.classList.add('wrong');
      }
    });

    if (selected.dataset.choice === correct) {
      setFeedback(step, 'Верно!', 'ok');
      return true;
    }

    setFeedback(step, 'Неверно. Правильный ответ подсвечен зелёным.', 'err');
    return false;
  }

  /* ============================================================
     ЗАДАНИЕ 5 — СОРТИРОВКА
     ============================================================ */

  let dragSortItem = null;

  function initSortTask() {
    const list = document.getElementById('sortList');
    if (!list) return;

    const items = list.querySelectorAll('.sort-item');

    items.forEach((item) => {
      item.addEventListener('dragstart', (e) => {
        if (state.stepChecked[5]) {
          e.preventDefault();
          return;
        }
        dragSortItem = item;
        item.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', '');
      });

      item.addEventListener('dragend', () => {
        item.classList.remove('dragging');
        dragSortItem = null;
        list.querySelectorAll('.sort-item').forEach((el) => {
          el.classList.remove('drag-over');
        });
      });

      item.addEventListener('dragover', (e) => {
        if (state.stepChecked[5]) return;
        if (!dragSortItem || dragSortItem === item) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        item.classList.add('drag-over');
      });

      item.addEventListener('dragleave', () => {
        item.classList.remove('drag-over');
      });

      item.addEventListener('drop', (e) => {
        if (state.stepChecked[5]) return;
        e.preventDefault();
        item.classList.remove('drag-over');
        if (!dragSortItem || dragSortItem === item) return;

        const itemsArr = Array.from(list.children);
        const fromIdx = itemsArr.indexOf(dragSortItem);
        const toIdx = itemsArr.indexOf(item);

        if (fromIdx < toIdx) {
          item.after(dragSortItem);
        } else {
          item.before(dragSortItem);
        }
      });
    });

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('.sort-arrow');
      if (!btn) return;
      if (state.stepChecked[5]) return;

      const item = btn.closest('.sort-item');
      const dir = btn.dataset.dir;

      if (dir === 'up' && item.previousElementSibling) {
        item.parentNode.insertBefore(item, item.previousElementSibling);
      } else if (dir === 'down' && item.nextElementSibling) {
        item.parentNode.insertBefore(item.nextElementSibling, item);
      }

      const btn5 = document.querySelector('.btn-quiz-action[data-step="5"]');
      if (btn5) btn5.disabled = false;
    });
  }

  function checkSortTask() {
    const list = document.getElementById('sortList');
    const items = list.querySelectorAll('.sort-item');
    let allCorrect = true;

    items.forEach((item, index) => {
      item.classList.remove('correct', 'wrong');
      const expected = ATMOSPHERE_ORDER[index];
      if (item.dataset.order === expected) {
        item.classList.add('correct');
      } else {
        item.classList.add('wrong');
        allCorrect = false;
      }
    });

    if (allCorrect) {
      setFeedback(5, 'Идеально! Слои атмосферы выстроены верно.', 'ok');
      return true;
    }

    setFeedback(5, 'Порядок неверный. Зелёным отмечены верные позиции.', 'err');
    return false;
  }

  /* ============================================================
     УНИВЕРСАЛЬНЫЙ ОБРАБОТЧИК КНОПКИ «ПРОВЕРИТЬ / ДАЛЕЕ»
     ============================================================ */
  function initActionButtons() {
    document.querySelectorAll('.btn-quiz-action').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;

        const step = parseInt(btn.dataset.step, 10);
        const action = btn.dataset.action;

        if (action === 'next') {
          goToNextStep(step);
          return;
        }

        let isCorrect = false;

        if (step === 1) {
          isCorrect = checkMatchTask();
        } else if (step >= 2 && step <= 4) {
          isCorrect = checkChoiceTask(step);
        } else if (step === 5) {
          isCorrect = checkSortTask();
        }

        state.stepChecked[step] = true;
        state.stepCorrect[step] = isCorrect;
        if (isCorrect) state.correctCount++;

        if (step >= 2 && step <= 4) lockChoiceButtons(step);
        if (step === 1) {
          document.querySelectorAll('.planet-chip').forEach((p) => {
            p.setAttribute('draggable', 'false');
            p.style.cursor = 'default';
          });
        }
        if (step === 5) {
          document.querySelectorAll('.sort-item').forEach((s) => {
            s.setAttribute('draggable', 'false');
          });
        }

        setActionNext(step);
        btn.disabled = false;
      });
    });

    [2, 3, 4].forEach((step) => {
      const list = document.querySelector(`.choice-list[data-step="${step}"]`);
      if (!list) return;
      list.addEventListener('click', (e) => {
        if (!e.target.closest('.choice-btn')) return;
        if (state.stepChecked[step]) return;

        const btn = document.querySelector(
          `.btn-quiz-action[data-step="${step}"]`
        );
        if (btn) btn.disabled = false;
      });
    });

    const btn5 = document.querySelector('.btn-quiz-action[data-step="5"]');
    if (btn5) btn5.disabled = false;
  }

  function goToNextStep(fromStep) {
    if (fromStep >= TOTAL_STEPS) {
      finishQuiz();
      return;
    }

    const next = fromStep + 1;
    state.currentStep = next;
    showStep(String(next));
  }

  /* ============================================================
     ЗАВЕРШЕНИЕ КВИЗА
     ============================================================ */

  function finishQuiz() {
    const correctEl = document.getElementById('resultCorrect');
    if (correctEl) correctEl.textContent = state.correctCount;

    if (state.correctCount >= PASS_SCORE) {
      saveQuizProgress();

      const awardedKey = QUIZ_ID + '_rewarded';
      if (!localStorage.getItem(awardedKey)) {
        localStorage.setItem(awardedKey, 'true');
      }
    }

    showStep('final');
  }

  /* ============================================================
     ПЕРЕХВАТ КНОПКИ «ВЕРНУТЬСЯ В МЕНЮ ОБУЧЕНИЯ»
     ============================================================ */

  function initReturnButton() {
    const returnLinks = document.querySelectorAll(
      '#step-final a[href*="learning.html"]'
    );

    returnLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();

        if (state.correctCount >= PASS_SCORE) {
          saveQuizProgress();
        }

        const target = link.getAttribute('href');
        if (target) {
          window.location.href = target;
        }
      });
    });
  }

  /* ============================================================
     ИНИЦИАЛИЗАЦИЯ
     ============================================================ */
  function init() {
    initMatchTask();
    initChoiceTasks();
    initSortTask();
    initActionButtons();
    initReturnButton();
    updateCheckButtonForStep1();
    showStep('1');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();