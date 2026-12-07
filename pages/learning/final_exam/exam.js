/* ============================================================
   ФИНАЛЬНЫЙ ЭКЗАМЕН — ЛОГИКА
   Файл: pages/learning/final_exam/exam.js
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     КОНСТАНТЫ
     ============================================================ */
  const TOTAL_QUESTIONS = 20;
  const EXAM_DURATION = 15 * 60;
  const PASS_THRESHOLD = 16;
  const REWARD_EXP = 500;
  const AWARD_KEY = 'final_exam_awarded';

  // Ключ, который читает learning.js для показа кубка на финальном экзамене
  const LS_FINAL_PASSED = 'finalExamPassed';

  /* ============================================================
     БАЗА ВОПРОСОВ
     ============================================================ */
  const QUESTIONS = [
    {
      text: 'Какая планета самая горячая в Солнечной системе?',
      answers: [
        { id: 'a', text: 'Меркурий' },
        { id: 'b', text: 'Венера' },
        { id: 'c', text: 'Марс' },
        { id: 'd', text: 'Юпитер' }
      ],
      correct: 'b'
    },
    {
      text: 'Сколько времени Белка и Стрелка провели в космосе?',
      answers: [
        { id: 'a', text: '17 часов' },
        { id: 'b', text: '25 часов' },
        { id: 'c', text: '50 часов' },
        { id: 'd', text: '108 минут' }
      ],
      correct: 'b'
    },
    {
      text: 'Какой слой атмосферы защищает Землю от ультрафиолета?',
      answers: [
        { id: 'a', text: 'Тропосфера' },
        { id: 'b', text: 'Стратосфера (озоновый слой)' },
        { id: 'c', text: 'Мезосфера' },
        { id: 'd', text: 'Экзосфера' }
      ],
      correct: 'b'
    },
    {
      text: 'Почему в космосе небо чёрное?',
      answers: [
        { id: 'a', text: 'Там нет воздуха для рассеивания света' },
        { id: 'b', text: 'Солнце не светит в космосе' },
        { id: 'c', text: 'Свет поглощается чёрными дырами' },
        { id: 'd', text: 'Так работает зрение космонавта' }
      ],
      correct: 'a'
    },
    {
      text: 'На какой максимальной высоте был Гагарин?',
      answers: [
        { id: 'a', text: '100 км' },
        { id: 'b', text: '200 км' },
        { id: 'c', text: '327 км' },
        { id: 'd', text: '400 км' }
      ],
      correct: 'c'
    },
    {
      text: 'С какого года люди непрерывно живут на МКС?',
      answers: [
        { id: 'a', text: '1998' },
        { id: 'b', text: '2000' },
        { id: 'c', text: '2010' },
        { id: 'd', text: '2020' }
      ],
      correct: 'b'
    },
    {
      text: 'Что находится на спине скафандра?',
      answers: [
        { id: 'a', text: 'Парашют' },
        { id: 'b', text: 'Ранец с системой жизнеобеспечения' },
        { id: 'c', text: 'Аккумулятор' },
        { id: 'd', text: 'Запасной шлем' }
      ],
      correct: 'b'
    },
    {
      text: 'Где приземлился Гагарин?',
      answers: [
        { id: 'a', text: 'В Казахстане' },
        { id: 'b', text: 'В Саратовской области' },
        { id: 'c', text: 'В Сибири' },
        { id: 'd', text: 'В Подмосковье' }
      ],
      correct: 'b'
    },
    {
      text: 'Почему космонавты спят в пристёгнутых спальных мешках?',
      answers: [
        { id: 'a', text: 'Чтобы не улететь' },
        { id: 'b', text: 'Чтобы не замёрзнуть' },
        { id: 'c', text: 'Так требует инструкция' },
        { id: 'd', text: 'Так удобнее дышать' }
      ],
      correct: 'a'
    },
    {
      text: 'Что произошло со скафандром Леонова?',
      answers: [
        { id: 'a', text: 'Раздулся из-за перепада давления' },
        { id: 'b', text: 'Порвался' },
        { id: 'c', text: 'Закончился кислород' },
        { id: 'd', text: 'Отказала связь' }
      ],
      correct: 'a'
    },
    {
      text: 'Сколько рассветов видят космонавты за сутки на МКС?',
      answers: [
        { id: 'a', text: '4' },
        { id: 'b', text: '8' },
        { id: 'c', text: '16' },
        { id: 'd', text: '24' }
      ],
      correct: 'c'
    },
    {
      text: 'Как работает туалет на МКС?',
      answers: [
        { id: 'a', text: 'На основе воды' },
        { id: 'b', text: 'Вакуумный, как пылесос' },
        { id: 'c', text: 'Химический' },
        { id: 'd', text: 'Такой же, как на Земле' }
      ],
      correct: 'b'
    },
    {
      text: 'Что такое гравитационные волны?',
      answers: [
        { id: 'a', text: 'Волны на поверхности океана' },
        { id: 'b', text: '«Рябь» пространства-времени' },
        { id: 'c', text: 'Магнитные возмущения' },
        { id: 'd', text: 'Колебания солнечного ветра' }
      ],
      correct: 'b'
    },
    {
      text: 'Какую тягу развивает двигатель РД-171МВ?',
      answers: [
        { id: 'a', text: '100 тонн' },
        { id: 'b', text: '400 тонн' },
        { id: 'c', text: '800 тонн' },
        { id: 'd', text: '1500 тонн' }
      ],
      correct: 'c'
    },
    {
      text: 'Какое топливо используется на ракете «Амур»?',
      answers: [
        { id: 'a', text: 'Керосин + кислород' },
        { id: 'b', text: 'Сжиженный природный газ + кислород' },
        { id: 'c', text: 'Водород + кислород' },
        { id: 'd', text: 'Твёрдое топливо' }
      ],
      correct: 'b'
    },
    {
      text: 'Сколько летал «Вояджер-1», используя гравитационные маневры?',
      answers: [
        { id: 'a', text: 'более 10 лет' },
        { id: 'b', text: 'более 20 лет' },
        { id: 'c', text: 'более 40 лет' },
        { id: 'd', text: 'более 100 лет' }
      ],
      correct: 'c'
    },
    {
      text: 'Что такое парадокс Ферми?',
      answers: [
        { id: 'a', text: '«Если жизнь так вероятна, почему мы не видим инопланетян?»' },
        { id: 'b', text: 'Загадка чёрных дыр' },
        { id: 'c', text: 'Парадокс времени в космосе' },
        { id: 'd', text: 'Загадка тёмной материи' }
      ],
      correct: 'a'
    },
    {
      text: 'Сколько лет займёт полёт к Проксиме Центавра на 20% скорости света?',
      answers: [
        { id: 'a', text: '4 года' },
        { id: 'b', text: '20 лет' },
        { id: 'c', text: '100 лет' },
        { id: 'd', text: '1000 лет' }
      ],
      correct: 'b'
    },
    {
      text: 'Кто сказал: «Люди, будем хранить и приумножать эту красоту, а не разрушать её!»?',
      answers: [
        { id: 'a', text: 'Королёв' },
        { id: 'b', text: 'Гагарин' },
        { id: 'c', text: 'Титов' },
        { id: 'd', text: 'Леонов' }
      ],
      correct: 'b'
    },
    {
      text: 'Какая миссия ищет атмосферы экзопланет?',
      answers: [
        { id: 'a', text: 'Hubble' },
        { id: 'b', text: 'TESS' },
        { id: 'c', text: 'James Webb' },
        { id: 'd', text: 'Voyager' }
      ],
      correct: 'c'
    }
  ];

  /* ============================================================
     СОСТОЯНИЕ
     ============================================================ */
  const state = {
    currentIndex: 0,
    answers: [],
    selectedAnswer: null,
    finished: false,
    timeLeft: EXAM_DURATION,
    timerId: null,
  };

  /* ============================================================
     ССЫЛКИ НА DOM
     ============================================================ */
  const examScreen = document.getElementById('examScreen');
  const resultScreen = document.getElementById('resultScreen');

  const progressText = document.getElementById('examProgressText');
  const timerEl = document.getElementById('examTimer');
  const timerValue = document.getElementById('timerValue');

  const progressFill = document.getElementById('quizProgressFill');

  const questionNumber = document.getElementById('questionNumber');
  const questionText = document.getElementById('questionText');
  const answersContainer = document.getElementById('examAnswers');
  const btnNext = document.getElementById('btnNext');

  const resultIcon = document.getElementById('resultIcon');
  const resultTitle = document.getElementById('resultTitle');
  const resultScore = document.getElementById('resultScore');
  const resultStatus = document.getElementById('resultStatus');
  const btnRetry = document.getElementById('btnRetry');
  const btnHallOfFame = document.getElementById('btnHallOfFame');

  /* ============================================================
     ТАЙМЕР
     ============================================================ */

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function startTimer() {
    updateTimerDisplay();

    state.timerId = setInterval(() => {
      state.timeLeft--;

      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        updateTimerDisplay();
        stopTimer();
        finishExam(true);
        return;
      }

      updateTimerDisplay();
    }, 1000);
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function updateTimerDisplay() {
    timerValue.textContent = formatTime(state.timeLeft);

    // Меньше 2 минут — красная пульсация
    if (state.timeLeft <= 120) {
      timerEl.classList.add('critical');
    } else {
      timerEl.classList.remove('critical');
    }
  }

  /* ============================================================
     ОТРИСОВКА ВОПРОСА
     ============================================================ */

  function renderProgress() {
    const num = state.currentIndex + 1;
    progressText.textContent = `Вопрос ${num} из ${TOTAL_QUESTIONS}`;

    // Заполняем полосу прогресса: (номер текущего вопроса / всего) * 100%
    if (progressFill) {
      progressFill.style.width =
        ((state.currentIndex + 1) / QUESTIONS.length) * 100 + '%';
    }
  }

  function renderQuestion() {
    const q = QUESTIONS[state.currentIndex];
    state.selectedAnswer = null;

    questionNumber.textContent = `Вопрос ${state.currentIndex + 1}`;
    questionText.textContent = q.text;

    answersContainer.innerHTML = '';
    q.answers.forEach((answer) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'exam-answer-btn';
      btn.dataset.id = answer.id;
      btn.textContent = `${answer.id.toUpperCase()}) ${answer.text}`;

      btn.addEventListener('click', () => onAnswerClick(answer.id));
      answersContainer.appendChild(btn);
    });

    btnNext.classList.add('hidden');

    const prevAnswer = state.answers[state.currentIndex];
    if (prevAnswer) {
      const prevBtn = answersContainer.querySelector(
        `.exam-answer-btn[data-id="${prevAnswer}"]`
      );
      if (prevBtn) prevBtn.classList.add('selected');
      state.selectedAnswer = prevAnswer;
      btnNext.classList.remove('hidden');
    }

    renderProgress();
  }

  function onAnswerClick(answerId) {
    if (state.finished) return;

    state.selectedAnswer = answerId;

    answersContainer.querySelectorAll('.exam-answer-btn').forEach((btn) => {
      btn.classList.remove('selected');
    });
    const btn = answersContainer.querySelector(
      `.exam-answer-btn[data-id="${answerId}"]`
    );
    if (btn) btn.classList.add('selected');

    btnNext.classList.remove('hidden');
  }

  /* ============================================================
     ПЕРЕХОД ДАЛЕЕ
     ============================================================ */

  function onNextClick() {
    if (state.finished) return;
    if (!state.selectedAnswer) return;

    state.answers[state.currentIndex] = state.selectedAnswer;

    answersContainer.querySelectorAll('.exam-answer-btn').forEach((btn) => {
      btn.disabled = true;
    });

    if (state.currentIndex === TOTAL_QUESTIONS - 1) {
      finishExam(false);
      return;
    }

    state.currentIndex++;
    renderQuestion();
  }

  /* ============================================================
     ЗАВЕРШЕНИЕ ЭКЗАМЕНА
     ============================================================ */

  function finishExam(timeExpired) {
    if (state.finished) return;
    state.finished = true;
    stopTimer();

    let correct = 0;
    QUESTIONS.forEach((q, i) => {
      if (state.answers[i] === q.correct) correct++;
    });

    examScreen.classList.add('hidden');
    resultScreen.classList.remove('hidden');

    renderResults(correct, timeExpired);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderResults(correct, timeExpired) {
    resultScore.textContent =
      `Вы успешно ответили на ${correct} из ${TOTAL_QUESTIONS} вопросов!`;

    if (timeExpired) {
      resultTitle.textContent = 'Время вышло!';
    } else {
      resultTitle.textContent = 'Экзамен завершён';
    }

    resultStatus.classList.remove('passed', 'failed');
    btnRetry.classList.add('hidden');
    btnHallOfFame.classList.add('hidden');

    // Успешная сдача: минимум 16 правильных ответов из 20 (80%)
    if (correct >= PASS_THRESHOLD) {
      resultIcon.textContent = '🏆';
      resultStatus.textContent =
        'Звание: Офицер Галактической Академии. Экзамен сдан!';
      resultStatus.classList.add('passed');

      btnHallOfFame.classList.remove('hidden');

      // Записываем флаг сдачи — его читает learning.js
      try {
        localStorage.setItem(LS_FINAL_PASSED, 'true');
      } catch (e) {
        console.warn('Не удалось сохранить флаг экзамена:', e);
      }

      if (!localStorage.getItem(AWARD_KEY)) {
        awardExp(REWARD_EXP);
        localStorage.setItem(AWARD_KEY, 'true');
        localStorage.setItem('hall_of_fame_unlocked', 'true');
      }
    } else {
      resultIcon.textContent = '📘';
      resultStatus.textContent =
        'Экзамен не сдан. Требуется набрать минимум 80% правильных ответов (16 из 20). Попробуйте ещё раз!';
      resultStatus.classList.add('failed');

      btnRetry.classList.remove('hidden');
    }
  }

  function awardExp(amount) {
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
     ПЕРЕЗАПУСК
     ============================================================ */

  function restartExam() {
    stopTimer();

    state.currentIndex = 0;
    state.answers = [];
    state.selectedAnswer = null;
    state.finished = false;
    state.timeLeft = EXAM_DURATION;

    examScreen.classList.remove('hidden');
    resultScreen.classList.add('hidden');
    timerEl.classList.remove('critical');

    startTimer();
    renderQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ============================================================
     ИНИЦИАЛИЗАЦИЯ
     ============================================================ */

  function init() {
    btnNext.addEventListener('click', onNextClick);
    btnRetry.addEventListener('click', restartExam);

    startTimer();
    renderQuestion();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();