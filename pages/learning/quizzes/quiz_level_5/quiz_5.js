/* ============================================================
   КВИЗ УРОВНЯ 5 — ЛОГИКА
   Файл: pages/learning/quizzes/quiz_level_5/quiz_5.js
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     КОНСТАНТЫ
     ============================================================ */
  const TOTAL_STEPS = 5;
  const REWARD_EXP = 100;

  // Ключи LocalStorage — QUIZZES_KEY строго совпадает с LS_QUIZZES в learning.js
  const QUIZZES_KEY = 'passedQuizzes';
  const CURRENT_USER_KEY = 'cosmo_current_user';
  const USERS_KEY = 'cosmo_users';

  // ID этого квиза — строго 'quiz_level_5'
  const QUIZ_ID = 'quiz_level_5';

  const PASS_SCORE = 3;

  const CHOICE_ANSWERS = {
    1: 'a',
    2: 'b',
    3: 'b',
    4: 'c',
    5: 'b'
  };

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

  function addExpToCurrentUser(amount) {
    try {
      const raw = localStorage.getItem(CURRENT_USER_KEY);
      if (!raw) return;

      const user = JSON.parse(raw);
      user.exp = (user.exp || 0) + amount;
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));

      const usersRaw = localStorage.getItem(USERS_KEY);
      if (usersRaw) {
        const users = JSON.parse(usersRaw);
        const idx = users.findIndex((u) => u.nick === user.nick);
        if (idx !== -1) {
          users[idx].exp = (users[idx].exp || 0) + amount;
          localStorage.setItem(USERS_KEY, JSON.stringify(users));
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

  /* ============================================================
     ЗАДАНИЯ 1–5 — ВИКТОРИНА
     ============================================================ */
  function initChoiceTasks() {
    [1, 2, 3, 4, 5].forEach((step) => {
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

        const isCorrect = checkChoiceTask(step);

        state.stepChecked[step] = true;
        state.stepCorrect[step] = isCorrect;
        if (isCorrect) state.correctCount++;

        lockChoiceButtons(step);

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
     ЗАВЕРШЕНИЕ КВИЗА — сохранение СРАЗУ при показе экрана победы
     ============================================================ */

  function finishQuiz() {
    const correctEl = document.getElementById('resultCorrect');
    if (correctEl) correctEl.textContent = state.correctCount;

    // Сохраняем прогресс сразу, до нажатия кнопки возврата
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

        // Дублирующее сохранение перед переходом — страховка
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
    initChoiceTasks();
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