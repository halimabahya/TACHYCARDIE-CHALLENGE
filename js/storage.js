/**
 * Persistance de session et des préférences.
 * Une session live ne doit jamais être perdue à cause d'un rafraîchissement.
 */
(function () {
  'use strict';

  const SESSION_KEY = 'tachycardie-challenge.session.v1';
  const SETTINGS_KEY = 'tachycardie-challenge.settings.v1';
  const VERSION = 1;
  const DATA = window.TACHY_DATA;

  function createFreshState() {
    return {
      version: VERSION,
      started: false,
      screen: 'welcome',
      pendingStudentId: null,
      currentStudentId: null,
      currentQuestionId: null,
      selectedAnswer: null,
      participants: [],
      absent: [],
      usedQuestions: [],
      finalReason: null
    };
  }

  function uniqueNumberArray(value, min, max) {
    if (!Array.isArray(value)) return [];
    const seen = new Set();
    return value.filter((item) => {
      const number = Number(item);
      if (
        !Number.isInteger(number) ||
        number < min ||
        number > max ||
        seen.has(number)
      ) {
        return false;
      }
      seen.add(number);
      return true;
    });
  }

  function optionalNumber(value, min, max) {
    if (value === null || value === undefined || value === '') return null;
    const number = Number(value);
    return Number.isInteger(number) && number >= min && number <= max
      ? number
      : null;
  }

  /**
   * Nettoie un état importé du LocalStorage pour éviter les incohérences.
   */
  function sanitizeState(raw) {
    const fresh = createFreshState();
    if (!raw || typeof raw !== 'object') return fresh;

    const participants = uniqueNumberArray(
      raw.participants,
      0,
      DATA.TOTAL_STUDENTS - 1
    );
    const absent = uniqueNumberArray(
      raw.absent,
      0,
      DATA.TOTAL_STUDENTS - 1
    ).filter((id) => !participants.includes(id));
    const usedQuestions = uniqueNumberArray(
      raw.usedQuestions,
      1,
      DATA.TOTAL_QUESTIONS
    );
    const pendingStudentId = optionalNumber(
      raw.pendingStudentId,
      0,
      DATA.TOTAL_STUDENTS - 1
    );
    const currentStudentId = optionalNumber(
      raw.currentStudentId,
      0,
      DATA.TOTAL_STUDENTS - 1
    );
    const currentQuestionId = optionalNumber(
      raw.currentQuestionId,
      1,
      DATA.TOTAL_QUESTIONS
    );

    const pending =
      pendingStudentId !== null &&
      !participants.includes(pendingStudentId) &&
      !absent.includes(pendingStudentId)
        ? pendingStudentId
        : null;

    const allowedScreens = [
      'welcome',
      'draw',
      'questions',
      'question',
      'feedback',
      'final'
    ];
    let screen = allowedScreens.includes(raw.screen) ? raw.screen : 'draw';
    if (!raw.started) screen = 'welcome';

    let currentStudent =
      currentStudentId !== null && participants.includes(currentStudentId)
        ? currentStudentId
        : null;
    let currentQuestion =
      currentQuestionId !== null && !usedQuestions.includes(currentQuestionId)
        ? currentQuestionId
        : null;

    if (screen !== 'welcome' && screen !== 'draw' && screen !== 'final') {
      if (currentStudent === null || currentQuestion === null) {
        screen = currentStudent === null ? 'draw' : 'questions';
        currentQuestion = null;
      }
    }

    if (screen === 'feedback') {
      if (currentStudent === null || currentQuestion === null) {
        screen = 'draw';
        currentQuestion = null;
      }
    }

    if (screen === 'welcome') {
      return fresh;
    }

    let selectedAnswer = null;
    if (['A', 'B', 'C'].includes(raw.selectedAnswer)) {
      selectedAnswer = raw.selectedAnswer;
    }

    return {
      version: VERSION,
      started: true,
      screen,
      pendingStudentId: pending,
      currentStudentId: currentStudent,
      currentQuestionId:
        screen === 'question' || screen === 'feedback' ? currentQuestion : null,
      selectedAnswer:
        screen === 'question' || screen === 'feedback' ? selectedAnswer : null,
      participants,
      absent,
      usedQuestions,
      finalReason: ['students', 'questions', 'both'].includes(raw.finalReason)
        ? raw.finalReason
        : null
    };
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (!raw) return createFreshState();
      return sanitizeState(JSON.parse(raw));
    } catch (error) {
      console.warn('Session locale illisible, réinitialisation.', error);
      return createFreshState();
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          ...state,
          version: VERSION
        })
      );
    } catch (error) {
      console.warn('Impossible de sauvegarder la session.', error);
    }
  }

  function clearState() {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch (error) {
      console.warn('Impossible de réinitialiser la session.', error);
    }
  }

  function loadSettings() {
    const defaults = { soundEnabled: true };
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        soundEnabled:
          typeof parsed.soundEnabled === 'boolean'
            ? parsed.soundEnabled
            : defaults.soundEnabled
      };
    } catch (error) {
      return defaults;
    }
  }

  function saveSettings(settings) {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      // Les préférences restent fonctionnelles pour la session en cours.
    }
  }

  window.SessionStore = Object.freeze({
    createFreshState,
    loadState,
    saveState,
    clearState,
    loadSettings,
    saveSettings,
    SESSION_KEY,
    SETTINGS_KEY
  });
})();
