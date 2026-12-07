(function () {
  'use strict';

  const TOTAL_STEPS = 5;
  const REWARD_EXP = 100;

  /* ============================================================
     КЛЮЧИ LOCALSTORAGE И ID КВИЗА
     ВАЖНО: QUIZZES_KEY должен совпадать с LS_QUIZZES в learning.js
     ============================================================ */
  const QUIZZES_KEY = 'passedQuizzes';   // ← тот же ключ, что читает learning.js
  const QUIZ_ID = 'quiz_level_3';        // ← для quiz_4.js: 'quiz_level_4' и т.д.

  const PASS_SCORE = 3;                  // минимум правильных для сдачи

  const CHOICE_ANSWERS = {
    1: 'b',
    2: 'c',
    3: 'c',
    5: 'b'
  };

  const LEONOV_ORDER = ['0', '1', '2', '3', '4'];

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

  /**
   * Записывает ID квиза в массив passedQuizzes (тот же ключ,
   * который читает learning.js). Добавляет без дубликатов.
   * Возвращает true при успехе.
   */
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

  /* ЗАДАНИЯ 1, 2, 3, 5 */
  function initChoiceTasks() {
    [1, 2, 3, 5].forEach((step) => {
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

  /* ЗАДАНИЕ 4 — ХРОНОЛОГИЯ */

  let dragSortItem = null;

  function shuffleSortItems() {
    const list = document.getElementById('sortList');
    if (!list) return;

    const items = Array.from(list.children);
    const shuffled = shuffleArray(items);

    list.innerHTML = '';
    shuffled.forEach((item) => list.appendChild(item));
  }

  function updateCheckButtonStep4() {
    const btn = document.querySelector('.btn-quiz-action[data-step="4"]');
    if (!btn) return;
    const list = document.getElementById('sortList');
    const count = list ? list.children.length : 0;
    btn.disabled = count < 5 || !!state.stepChecked[4];
  }

  function initSortTask() {
    const list = document.getElementById('sortList');
    if (!list) return;

    const items = list.querySelectorAll('.sort-item');

    items.forEach((item) => {
      item.addEventListener('dragstart', (e) => {
        if (state.stepChecked[4]) {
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
        if (state.stepChecked[4]) return;
        if (!dragSortItem || dragSortItem === item) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        item.classList.add('drag-over');
      });

      item.addEventListener('dragleave', () => {
        item.classList.remove('drag-over');
      });

      item.addEventListener('drop', (e) => {
        if (state.stepChecked[4]) return;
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

        updateCheckButtonStep4();
      });
    });

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('.sort-arrow');
      if (!btn) return;
      if (state.stepChecked[4]) return;

      const item = btn.closest('.sort-item');
      const dir = btn.dataset.dir;

      if (dir === 'up' && item.previousElementSibling) {
        item.parentNode.insertBefore(item, item.previousElementSibling);
      } else if (dir === 'down' && item.nextElementSibling) {
        item.parentNode.insertBefore(item.nextElementSibling, item);
      }

      updateCheckButtonStep4();
    });

    updateCheckButtonStep4();
  }

  function checkSortTask() {
    const list = document.getElementById('sortList');
    const items = list.querySelectorAll('.sort-item');
    let allCorrect = true;

    items.forEach((item, index) => {
      item.classList.remove('correct', 'wrong');
      const expected = LEONOV_ORDER[index];

      if (item.dataset.order === expected) {
        item.classList.add('correct');
      } else {
        item.classList.add('wrong');
        allCorrect = false;
      }
    });

    if (allCorrect) {
      setFeedback(4, 'Идеально! События выстроены в верном порядке.', 'ok');
      return true;
    }

    setFeedback(4, 'Порядок неверный. Зелёным отмечены верные позиции.', 'err');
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

        if (step === 1 || step === 2 || step === 3 || step === 5) {
          isCorrect = checkChoiceTask(step);
        } else if (step === 4) {
          isCorrect = checkSortTask();
        }

        state.stepChecked[step] = true;
        state.stepCorrect[step] = isCorrect;
        if (isCorrect) state.correctCount++;

        if (step === 1 || step === 2 || step === 3 || step === 5) {
          lockChoiceButtons(step);
        }
        if (step === 4) {
          document.querySelectorAll('#sortList .sort-item').forEach((s) => {
            s.setAttribute('draggable', 'false');
            s.style.cursor = 'default';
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
      // 1. Сохраняем ID квиза в passedQuizzes (для learning.js)
      saveQuizProgress();

      // 2. Начисляем EXP один раз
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
    shuffleSortItems();
    initSortTask();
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