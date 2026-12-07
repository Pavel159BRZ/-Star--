(function () {
  'use strict';

  const TOTAL_STEPS = 5;
  const REWARD_EXP = 100;

  /* ============================================================
     КЛЮЧИ LOCALSTORAGE И ID КВИЗА
     ВАЖНО: QUIZZES_KEY должен совпадать с LS_QUIZZES в learning.js
     ============================================================ */
  const QUIZZES_KEY = 'passedQuizzes';
  const QUIZ_ID = 'quiz_level_4';

  const PASS_SCORE = 3;

  const CHOICE_ANSWERS = {
    1: 'b',
    2: 'b',
    3: 'c',
    4: 'b'
  };

  const state = {
    currentStep: 1,
    correctCount: 0,
    stepChecked: {},
    stepCorrect: {},
  };

  const quizSteps = document.querySelectorAll('.quiz-step');
  const progressFill = document.getElementById('quizProgressFill');
  const progressText = document.getElementById('quizProgressText');

  function showStep(step) {
    quizSteps.forEach((section) => {
      section.classList.toggle('hidden', section.id !== 'step-' + step);
    });
    updateProgress(step);
  }

  function updateProgress(step) {
    if (step === 'final') {
      progressFill.style.width = '100%';
      progressText.textContent = 'Миссия завершена!';
      return;
    }
    const percent = (step / TOTAL_STEPS) * 100;
    progressFill.style.width = percent + '%';
    progressText.textContent = `Задание ${step} из ${TOTAL_STEPS}`;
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

  function addExpToCurrentUser(amount) {
    try {
      const raw = localStorage.getItem('cosmo_current_user');
      if (!raw) return;

      const user = JSON.parse(raw);
      user.exp = (user.exp || 0) + amount;
      localStorage.setItem('cosmo_current_user', JSON.stringify(user));

      const usersRaw = localStorage.getItem('cosmo_users');
      if (usersRaw) {
        const users = JSON.parse(usersRaw);
        const idx = users.findIndex((u) => u.nick === user.nick);
        if (idx !== -1) {
          users[idx].exp = (users[idx].exp || 0) + amount;
          localStorage.setItem('cosmo_users', JSON.stringify(users));
        }
      }
    } catch (e) {
      console.warn('Не удалось начислить EXP:', e);
    }
  }

  /* ============================================================
     СОХРАНЕНИЕ ПРОГРЕССА КВИЗА (ключ passedQuizzes)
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

      console.log('Квиз сдан:', QUIZ_ID, '→ passedQuizzes =', passed);
      return true;
    } catch (e) {
      console.warn('Не удалось сохранить прогресс квиза:', e);
      return false;
    }
  }

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ЗАДАНИЯ 1–4 */
  function initChoiceTasks() {
    [1, 2, 3, 4].forEach((step) => {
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
     ЗАДАНИЕ 5 — ПЕРЕМЕЩЕНИЕ РАКЕТ (без клонирования)
     ============================================================ */

  let selectedRocket = null;

  /**
   * Перемешивает описания характеристик ракет в правом столбике.
   */
  function shuffleRocketZones() {
    const container = document.querySelector('#step-5 .match-descriptions');
    if (!container) return;

    const zones = Array.from(container.children);
    const shuffled = shuffleArray(zones);

    container.innerHTML = '';
    shuffled.forEach((zone) => container.appendChild(zone));
  }

  /**
   * Возвращает ракету обратно в левый столбик #rocketParts.
   */
  function returnRocketToList(chip) {
    const list = document.getElementById('rocketParts');
    if (!list || !chip) return;

    chip.classList.remove('selected', 'dragging', 'placed');
    chip.setAttribute('draggable', 'true');
    chip.style.cursor = '';

    list.appendChild(chip);
  }

  /**
   * Все ли 3 drop-zone заполнены РАЗНЫМИ ракетами?
   */
  function areAllRocketZonesFilled() {
    const zones = document.querySelectorAll('#step-5 .drop-zone');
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

  function updateCheckButtonStep5() {
    const btn = document.querySelector('.btn-quiz-action[data-step="5"]');
    if (!btn) return;
    if (state.stepChecked && state.stepChecked[5]) {
      btn.disabled = true;
      return;
    }
    btn.disabled = !areAllRocketZonesFilled();
  }

  /**
   * Перемещает ракету внутрь drop-zone.
   * Если там уже была другая — возвращает её в #rocketParts.
   */
  function placeRocketInZone(chip, zone) {
    if (!chip || !zone) return;

    const existing = zone.querySelector('.planet-chip');
    if (existing && existing !== chip) {
      returnRocketToList(existing);
    }

    chip.classList.remove('selected', 'dragging');
    chip.setAttribute('draggable', 'true');
    chip.style.cursor = 'pointer';

    zone.appendChild(chip);
    chip.classList.add('placed');

    if (selectedRocket === chip) selectedRocket = null;

    updateCheckButtonStep5();
  }

  function initRocketMatchTask() {
    const parts = document.querySelectorAll('#rocketParts .planet-chip');
    const dropZones = document.querySelectorAll('#step-5 .drop-zone');

    parts.forEach((part) => {
      part.addEventListener('dragstart', (e) => {
        if (state.stepChecked[5]) {
          e.preventDefault();
          return;
        }
        e.dataTransfer.setData('text/plain', part.dataset.answer);
        e.dataTransfer.effectAllowed = 'move';
        part.classList.add('dragging');
      });

      part.addEventListener('dragend', () => {
        part.classList.remove('dragging');
      });

      part.addEventListener('click', (e) => {
        if (state.stepChecked[5]) return;

        const parentZone = part.closest('.drop-zone');
        if (parentZone) {
          e.stopPropagation();
          returnRocketToList(part);
          updateCheckButtonStep5();
          return;
        }

        if (selectedRocket === part) {
          part.classList.remove('selected');
          selectedRocket = null;
        } else {
          if (selectedRocket) selectedRocket.classList.remove('selected');
          selectedRocket = part;
          part.classList.add('selected');
        }
      });
    });

    dropZones.forEach((zone) => {
      zone.addEventListener('dragover', (e) => {
        if (state.stepChecked[5]) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        zone.classList.add('drag-over');
      });

      zone.addEventListener('dragleave', () => {
        zone.classList.remove('drag-over');
      });

      zone.addEventListener('drop', (e) => {
        if (state.stepChecked[5]) return;
        e.preventDefault();
        zone.classList.remove('drag-over');

        const answer = e.dataTransfer.getData('text/plain');
        if (!answer) return;

        const source = document.querySelector(
          `#rocketParts .planet-chip[data-answer="${answer}"], #step-5 .drop-zone .planet-chip[data-answer="${answer}"]`
        );
        if (!source) return;

        placeRocketInZone(source, zone);
      });

      zone.addEventListener('click', (e) => {
        if (state.stepChecked[5]) return;

        if (e.target.closest('.planet-chip')) return;

        if (!selectedRocket) return;

        placeRocketInZone(selectedRocket, zone);
        selectedRocket = null;
      });
    });

    updateCheckButtonStep5();
  }

  function checkRocketTask() {
    const dropZones = document.querySelectorAll('#step-5 .drop-zone');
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
      setFeedback(5, 'Сначала распредели все ракеты по характеристикам.', 'err');
      return false;
    }

    if (allCorrect) {
      setFeedback(5, 'Отлично! Все ракеты на своих местах.', 'ok');
      return true;
    }

    setFeedback(5, 'Есть ошибки. Проверь красные зоны.', 'err');
    return false;
  }

  /* ОБРАБОТЧИК КНОПКИ «ПРОВЕРИТЬ / ДАЛЕЕ» */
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

        if (step >= 1 && step <= 4) {
          isCorrect = checkChoiceTask(step);
        } else if (step === 5) {
          isCorrect = checkRocketTask();
        }

        state.stepChecked[step] = true;
        state.stepCorrect[step] = isCorrect;
        if (isCorrect) state.correctCount++;

        if (step >= 1 && step <= 4) lockChoiceButtons(step);
        if (step === 5) {
          document.querySelectorAll('#rocketParts .planet-chip').forEach((p) => {
            p.setAttribute('draggable', 'false');
            p.style.cursor = 'default';
          });
        }

        setActionNext(step);
        btn.disabled = false;
      });
    });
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
        addExpToCurrentUser(REWARD_EXP);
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

  function init() {
    initChoiceTasks();
    shuffleRocketZones();
    initRocketMatchTask();
    initActionButtons();
    initReturnButton();
    showStep('1');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();