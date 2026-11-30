/**
 * Cartes question et correction bilingue.
 */
(function () {
  'use strict';

  const LETTERS = ['A', 'B', 'C'];

  class QuizView {
    constructor(options) {
      this.sound = options.sound;
      this.onSelectAnswer = options.onSelectAnswer;
      this.onValidate = options.onValidate;
      this.onContinue = options.onContinue;
      this.onClose = options.onClose;

      this.questionModal = document.getElementById('questionModal');
      this.feedbackModal = document.getElementById('feedbackModal');
      this.questionCard = document.getElementById('questionCard');
      this.feedbackCard = document.getElementById('feedbackCard');
      this.questionNumber = document.getElementById('questionNumber');
      this.questionFr = document.getElementById('questionFr');
      this.questionAr = document.getElementById('questionAr');
      this.answerList = document.getElementById('answerList');
      this.validateBtn = document.getElementById('validateBtn');
      this.answerHint = document.getElementById('answerHint');
      this.feedbackTitle = document.getElementById('feedbackTitle');
      this.feedbackSubtitle = document.getElementById('feedbackSubtitle');
      this.feedbackIcon = document.getElementById('feedbackIcon');
      this.feedbackCorrectAnswer = document.getElementById(
        'feedbackCorrectAnswer'
      );
      this.feedbackSelectedWrap = document.getElementById(
        'feedbackSelectedWrap'
      );
      this.feedbackSelectedAnswer = document.getElementById(
        'feedbackSelectedAnswer'
      );
      this.feedbackExplanation = document.getElementById(
        'feedbackExplanation'
      );
      this.feedbackArabicExplanation = document.getElementById(
        'feedbackArabicExplanation'
      );
      this.continueBtn = document.getElementById('continueBtn');
      this.feedbackStudent = document.getElementById('feedbackStudent');
      this.currentQuestion = null;
      this.selectedAnswer = null;
      this.locked = false;
      this.submitting = false;

      this._bindEvents();
    }

    _bindEvents() {
      this.answerList.addEventListener('click', (event) => {
        const button = event.target.closest('[data-answer]');
        if (!button || this.locked) return;
        const letter = button.dataset.answer;
        if (!LETTERS.includes(letter)) return;
        this._select(letter, true);
      });

      this.validateBtn.addEventListener('click', () => {
        if (
          !this.currentQuestion ||
          !this.selectedAnswer ||
          this.locked ||
          this.submitting
        ) {
          return;
        }
        this.submitting = true;
        this.locked = true;
        this.validateBtn.disabled = true;
        this.answerList
          .querySelectorAll('[data-answer]')
          .forEach((button) => {
            button.disabled = true;
          });
        this.onValidate(this.currentQuestion, this.selectedAnswer);
      });

      this.continueBtn.addEventListener('click', () => {
        if (this.sound) this.sound.click();
        this.onContinue();
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          if (!this.feedbackModal.hidden) return;
          if (!this.questionModal.hidden && !this.locked && this.onClose) {
            this.onClose();
          }
        }
        if (event.key === 'Tab') {
          const activeModal = !this.questionModal.hidden
            ? this.questionModal
            : !this.feedbackModal.hidden
              ? this.feedbackModal
              : null;
          if (!activeModal) return;
          const focusable = Array.from(
            activeModal.querySelectorAll(
              'button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            )
          ).filter((element) => element.offsetParent !== null);
          if (!focusable.length) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      });
    }

    openQuestion(question, selectedAnswer = null, options = {}) {
      this.currentQuestion = question;
      this.selectedAnswer = null;
      this.locked = false;
      this.submitting = false;
      this.feedbackModal.hidden = true;
      this.questionModal.hidden = false;
      document.body.classList.add('modal-open');
      this.questionNumber.textContent = `${String(question.id).padStart(
        2,
        '0'
      )} / 29`;
      this.questionFr.textContent = question.question;
      this.questionAr.textContent = question.arabic;
      this._renderAnswers(question);
      this.validateBtn.disabled = true;
      this.answerHint.textContent = 'Sélectionne une réponse pour continuer.';
      if (selectedAnswer && LETTERS.includes(selectedAnswer)) {
        this._select(selectedAnswer, false);
      }
      if (options.focus !== false) {
        window.setTimeout(() => {
          const selected = this.answerList.querySelector(
            `[data-answer="${selectedAnswer}"]`
          );
          const first = this.answerList.querySelector('[data-answer]');
          (selected || first)?.focus({ preventScroll: true });
        }, 380);
      }
    }

    _renderAnswers(question) {
      this.answerList.innerHTML = '';
      LETTERS.forEach((letter) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'answer-option';
        button.dataset.answer = letter;
        button.setAttribute('aria-pressed', 'false');

        const badge = document.createElement('span');
        badge.className = 'answer-letter';
        badge.textContent = letter;

        const text = document.createElement('span');
        text.className = 'answer-text';
        text.textContent = question.options[letter];

        const marker = document.createElement('span');
        marker.className = 'answer-marker';
        marker.innerHTML =
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7" /></svg>';

        button.append(badge, text, marker);
        this.answerList.appendChild(button);
      });
    }

    _select(letter, notify) {
      this.selectedAnswer = letter;
      this.answerList.querySelectorAll('[data-answer]').forEach((button) => {
        const active = button.dataset.answer === letter;
        button.classList.toggle('is-selected', active);
        button.setAttribute('aria-pressed', String(active));
      });
      this.validateBtn.disabled = false;
      this.answerHint.textContent = 'Réponse sélectionnée. Tu peux valider.';
      if (this.sound && notify) this.sound.click();
      if (notify) this.onSelectAnswer(letter);
    }

    showFeedback(question, selectedAnswer, isCorrect, studentName) {
      this.questionModal.hidden = true;
      this.feedbackModal.hidden = false;
      this.feedbackCard.classList.remove('is-correct', 'is-wrong');
      this.feedbackCard.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
      this.feedbackCard.dataset.result = isCorrect ? 'correct' : 'wrong';
      this.feedbackTitle.textContent = isCorrect
        ? 'EXCELLENTE RÉPONSE !'
        : "CE N'EST PAS LA BONNE RÉPONSE.";
      this.feedbackSubtitle.textContent = isCorrect
        ? 'Tu maîtrises cette notion. Continue comme ça !'
        : "Ne t'inquiète pas, l'essentiel est d'apprendre !";
      this.feedbackIcon.innerHTML = isCorrect
        ? '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m12 25 8 8 16-18" /></svg>'
        : '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 15 33 33M33 15 18 33" /></svg>';
      this.feedbackStudent.textContent = studentName;

      const correctOption = question.options[question.correct];
      this.feedbackCorrectAnswer.textContent = `${question.correct} — ${correctOption}`;

      if (!isCorrect) {
        this.feedbackSelectedWrap.hidden = false;
        this.feedbackSelectedAnswer.textContent = `${selectedAnswer} — ${
          question.options[selectedAnswer]
        }`;
      } else {
        this.feedbackSelectedWrap.hidden = true;
      }

      this.feedbackExplanation.textContent = question.explanation;
      this.feedbackArabicExplanation.textContent = question.arabicExplanation;

      this.currentQuestion = question;
      this.locked = true;
      window.setTimeout(() => {
        this.continueBtn.focus({ preventScroll: true });
      }, 520);
    }

    closeQuestion() {
      if (this.locked) return;
      this.questionModal.hidden = true;
      document.body.classList.remove('modal-open');
      this.currentQuestion = null;
      this.selectedAnswer = null;
    }

    closeAll() {
      this.questionModal.hidden = true;
      this.feedbackModal.hidden = true;
      document.body.classList.remove('modal-open');
      this.currentQuestion = null;
      this.selectedAnswer = null;
      this.locked = false;
      this.submitting = false;
    }

    get isQuestionOpen() {
      return !this.questionModal.hidden;
    }

    get isFeedbackOpen() {
      return !this.feedbackModal.hidden;
    }
  }

  window.QuizView = QuizView;
})();
