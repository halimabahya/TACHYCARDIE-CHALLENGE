/**
 * TACHYCARDIE CHALLENGE — Orchestration de l'expérience live.
 * Aucune dépendance externe : HTML, CSS et JavaScript natifs.
 */
(function () {
  'use strict';

  const DATA = window.TACHY_DATA;
  const Store = window.SessionStore;
  const $ = (id) => document.getElementById(id);

  const refs = {
    appShell: $('appShell'),
    globalProgress: $('globalProgress'),
    globalParticipants: $('globalParticipants'),
    globalAbsents: $('globalAbsents'),
    globalQuestions: $('globalQuestions'),
    soundToggle: $('soundToggle'),
    sessionToggle: $('sessionToggle'),
    fullscreenToggle: $('fullscreenToggle'),
    resetTopBtn: $('resetTopBtn'),
    startBtn: $('startBtn'),
    drawBtn: $('drawBtn'),
    drawRemaining: $('drawRemaining'),
    drawParticipants: $('drawParticipants'),
    drawQuestions: $('drawQuestions'),
    slotMachine: $('slotMachine'),
    questionStudentName: $('questionStudentName'),
    questionProgressLabel: $('questionProgressLabel'),
    questionProgressBar: $('questionProgressBar'),
    questionProgressFill: $('questionProgressFill'),
    questionRemaining: $('questionRemaining'),
    questionGrid: $('questionGrid'),
    resultModal: $('resultModal'),
    resultCard: $('resultCard'),
    resultIndex: $('resultIndex'),
    resultName: $('resultName'),
    resultRemaining: $('resultRemaining'),
    presentBtn: $('presentBtn'),
    absentBtn: $('absentBtn'),
    confirmModal: $('confirmModal'),
    confirmCard: $('confirmCard'),
    confirmIcon: $('confirmIcon'),
    confirmKicker: $('confirmKicker'),
    confirmTitle: $('confirmTitle'),
    confirmMessage: $('confirmMessage'),
    confirmCancel: $('confirmCancel'),
    confirmAccept: $('confirmAccept'),
    sessionBackdrop: $('sessionBackdrop'),
    sessionDrawer: $('sessionDrawer'),
    sessionClose: $('sessionClose'),
    drawerRemaining: $('drawerRemaining'),
    drawerParticipants: $('drawerParticipants'),
    drawerAbsents: $('drawerAbsents'),
    drawerQuestions: $('drawerQuestions'),
    drawerParticipantsCount: $('drawerParticipantsCount'),
    drawerAbsentsCount: $('drawerAbsentsCount'),
    drawerParticipantsList: $('drawerParticipantsList'),
    drawerAbsentsList: $('drawerAbsentsList'),
    drawerProgressLabel: $('drawerProgressLabel'),
    drawerProgressFill: $('drawerProgressFill'),
    finalReason: $('finalReason'),
    finalParticipants: $('finalParticipants'),
    finalQuestions: $('finalQuestions'),
    finalAbsents: $('finalAbsents'),
    finalParticipantsList: $('finalParticipantsList'),
    finalAbsentsList: $('finalAbsentsList'),
    finalParticipantsCount: $('finalParticipantsCount'),
    finalAbsentsCount: $('finalAbsentsCount'),
    restartBtn: $('restartBtn'),
    toast: $('toast'),
    toastIcon: $('toastIcon'),
    toastText: $('toastText'),
    liveAnnouncer: $('liveAnnouncer'),
    heroBpm: $('heroBpm'),
    confettiCanvas: $('confettiCanvas'),
    ambientCanvas: $('ambientCanvas')
  };

  const screens = {
    welcome: $('screen-welcome'),
    draw: $('screen-draw'),
    questions: $('screen-questions'),
    final: $('screen-final')
  };

  const questionModals = [$('questionModal'), $('feedbackModal')];
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let state = Store.loadState();
  let settings = Store.loadSettings();
  let reducedMotion = motionQuery.matches;
  let isDrawing = false;
  let confirmAction = null;
  let confirmReturnFocus = null;
  let toastTimer = null;
  let toastHideTimer = null;
  let finalCelebrated = false;
  let lastFocusedElement = null;
  let drawerCloseTimer = null;

  const sound = new window.SoundKit(settings.soundEnabled);
  let celebration = null;
  let ambient = null;
  let slotMachine = null;
  let quiz = null;

  /* -------------------------------------------------------
     Données et calculs de session
     ------------------------------------------------------- */

  function studentName(id) {
    return DATA.STUDENTS[id] || 'Élève inconnu';
  }

  function questionById(id) {
    return DATA.QUESTIONS.find((question) => question.id === Number(id));
  }

  function allStudentIds() {
    return DATA.STUDENTS.map((_, index) => index);
  }

  function pendingId() {
    return state.pendingStudentId;
  }

  function getAvailableIds() {
    const excluded = new Set([...state.participants, ...state.absent]);
    if (state.pendingStudentId !== null) {
      excluded.add(state.pendingStudentId);
    }
    return allStudentIds().filter((id) => !excluded.has(id));
  }

  function getAllUnprocessedIds() {
    const excluded = new Set([...state.participants, ...state.absent]);
    return allStudentIds().filter((id) => !excluded.has(id));
  }

  function getStats() {
    const available = getAvailableIds();
    return {
      participants: state.participants.length,
      absent: state.absent.length,
      questions: state.usedQuestions.length,
      remaining: available.length,
      accounted: state.participants.length + state.absent.length,
      questionsRemaining: DATA.TOTAL_QUESTIONS - state.usedQuestions.length
    };
  }

  function shouldFinalize() {
    if (state.pendingStudentId !== null) return false;
    const stats = getStats();
    return (
      stats.accounted >= DATA.TOTAL_STUDENTS ||
      stats.questions >= DATA.TOTAL_QUESTIONS ||
      stats.remaining === 0
    );
  }

  function computeFinalReason() {
    const stats = getStats();
    const allStudents = stats.accounted >= DATA.TOTAL_STUDENTS;
    const allQuestions = stats.questions >= DATA.TOTAL_QUESTIONS;
    if (allStudents && allQuestions) return 'both';
    if (allQuestions) return 'questions';
    return 'students';
  }

  function randomIndex(max) {
    if (max <= 0) return 0;
    const cryptoObject = window.crypto || window.msCrypto;
    if (!cryptoObject || typeof cryptoObject.getRandomValues !== 'function') {
      return Math.floor(Math.random() * max);
    }
    const limit = Math.floor(0xffffffff / max) * max;
    const values = new Uint32Array(1);
    do {
      cryptoObject.getRandomValues(values);
    } while (values[0] >= limit);
    return values[0] % max;
  }

  function persist() {
    Store.saveState(state);
  }

  function announce(message) {
    refs.liveAnnouncer.textContent = '';
    window.setTimeout(() => {
      refs.liveAnnouncer.textContent = message;
    }, 60);
  }

  /* -------------------------------------------------------
     Interface générale
     ------------------------------------------------------- */

  function syncModalBodyState() {
    const hasModal =
      !refs.resultModal.hidden ||
      !refs.confirmModal.hidden ||
      questionModals.some((modal) => !modal.hidden) ||
      (!refs.sessionDrawer.hidden &&
        refs.sessionDrawer.classList.contains('is-open'));
    document.body.classList.toggle('modal-open', hasModal);
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([key, screen]) => {
      const active = key === name;
      screen.hidden = !active;
      screen.classList.toggle('is-active', active);
    });
    document.body.dataset.screen = name;
    updateStats();
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }

  function screenNameForState() {
    if (state.screen === 'question' || state.screen === 'feedback') {
      return 'questions';
    }
    if (state.screen === 'welcome') return 'welcome';
    if (state.screen === 'final') return 'final';
    return 'draw';
  }

  function updateStats() {
    const stats = getStats();
    refs.globalProgress.hidden = state.screen === 'welcome';
    refs.globalParticipants.textContent = String(stats.participants);
    refs.globalAbsents.textContent = String(stats.absent);
    refs.globalQuestions.textContent = `${stats.questions}/${DATA.TOTAL_QUESTIONS}`;

    refs.resetTopBtn.hidden = !state.started;
    refs.sessionToggle.hidden = !state.started;

    refs.drawRemaining.textContent = String(stats.remaining);
    refs.drawParticipants.textContent = String(stats.participants);
    refs.drawQuestions.textContent = `${stats.questions}/${DATA.TOTAL_QUESTIONS}`;

    const percentage = Math.round(
      (stats.questions / DATA.TOTAL_QUESTIONS) * 100
    );
    refs.questionProgressLabel.textContent = `${stats.questions} / ${DATA.TOTAL_QUESTIONS}`;
    refs.questionProgressFill.style.width = `${percentage}%`;
    refs.questionProgressBar.setAttribute('aria-valuenow', String(stats.questions));
    refs.questionRemaining.textContent = String(stats.questionsRemaining);

    refs.drawerRemaining.textContent = String(stats.remaining);
    refs.drawerParticipants.textContent = String(stats.participants);
    refs.drawerAbsents.textContent = String(stats.absent);
    refs.drawerQuestions.textContent = `${stats.questions}/${DATA.TOTAL_QUESTIONS}`;
    refs.drawerProgressLabel.textContent = `${stats.questions} / ${DATA.TOTAL_QUESTIONS}`;
    refs.drawerProgressFill.style.width = `${percentage}%`;
  }

  function updateSoundUI() {
    refs.soundToggle.setAttribute(
      'aria-pressed',
      String(settings.soundEnabled)
    );
    refs.soundToggle.setAttribute(
      'aria-label',
      settings.soundEnabled ? 'Couper le son' : 'Activer le son'
    );
    refs.soundToggle.title = settings.soundEnabled
      ? 'Couper le son'
      : 'Activer le son';
    const onIcon = refs.soundToggle.querySelector('[data-sound-on]');
    const offIcon = refs.soundToggle.querySelector('[data-sound-off]');
    onIcon.hidden = !settings.soundEnabled;
    offIcon.hidden = settings.soundEnabled;
  }

  function updateFullscreenUI() {
    const active = Boolean(document.fullscreenElement);
    const onIcon = refs.fullscreenToggle.querySelector(
      '[data-fullscreen-on]'
    );
    const offIcon = refs.fullscreenToggle.querySelector(
      '[data-fullscreen-off]'
    );
    onIcon.hidden = active;
    offIcon.hidden = !active;
    refs.fullscreenToggle.setAttribute(
      'aria-label',
      active ? 'Quitter le plein écran' : 'Passer en plein écran'
    );
    refs.fullscreenToggle.title = active
      ? 'Quitter le plein écran'
      : 'Plein écran';
  }

  function showToast(message, tone = 'success') {
    if (toastTimer) window.clearTimeout(toastTimer);
    if (toastHideTimer) window.clearTimeout(toastHideTimer);
    refs.toastText.textContent = message;
    const iconName = tone === 'warning' ? 'icon-alert' : 'icon-check';
    refs.toastIcon.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#${iconName}"></use></svg>`;
    refs.toastIcon.classList.toggle('is-warning', tone === 'warning');
    refs.toast.hidden = false;
    requestAnimationFrame(() => {
      refs.toast.classList.add('is-visible');
    });
    toastHideTimer = window.setTimeout(() => {
      refs.toast.classList.remove('is-visible');
      toastTimer = window.setTimeout(() => {
        refs.toast.hidden = true;
      }, 420);
    }, 3300);
  }

  function fillNameChips(container, ids, emptyLabel) {
    container.innerHTML = '';
    if (!ids.length) {
      const empty = document.createElement('span');
      empty.className = 'name-chips-empty';
      empty.textContent = emptyLabel;
      container.appendChild(empty);
      return;
    }
    ids.forEach((id) => {
      const chip = document.createElement('span');
      chip.className = 'name-chip';
      chip.textContent = studentName(id);
      chip.title = studentName(id);
      container.appendChild(chip);
    });
  }

  function updateSessionLists() {
    fillNameChips(
      refs.drawerParticipantsList,
      state.participants,
      'Aucun participant pour le moment.'
    );
    fillNameChips(
      refs.drawerAbsentsList,
      state.absent,
      'Aucun élève absent.'
    );
    refs.drawerParticipantsCount.textContent = String(
      state.participants.length
    );
    refs.drawerAbsentsCount.textContent = String(state.absent.length);
  }

  /* -------------------------------------------------------
     Tirage
     ------------------------------------------------------- */

  function setDrawButtonState(label, disabled) {
    const labelElement = refs.drawBtn.querySelector('.draw-btn-label');
    if (labelElement) labelElement.textContent = label;
    refs.drawBtn.disabled = disabled;
  }

  function fillResultPanel() {
    const pending = pendingId();
    if (pending === null) return;
    const stats = getStats();
    refs.resultName.textContent = studentName(pending);
    refs.resultIndex.textContent = `${String(
      Math.min(stats.accounted + 1, DATA.TOTAL_STUDENTS)
    ).padStart(2, '0')} / ${DATA.TOTAL_STUDENTS}`;
    refs.resultRemaining.textContent = String(stats.remaining);
  }

  function openResultModal() {
    if (pendingId() === null) return;
    fillResultPanel();
    if (refs.resultModal.hidden) {
      lastFocusedElement = document.activeElement;
      refs.resultModal.hidden = false;
      syncModalBodyState();
      window.setTimeout(() => {
        refs.presentBtn.focus({ preventScroll: true });
      }, 180);
    }
  }

  function closeResultModal(restoreFocus = false) {
    if (refs.resultModal.hidden) return;
    refs.resultModal.hidden = true;
    syncModalBodyState();
    if (restoreFocus) {
      window.setTimeout(() => {
        if (!refs.drawBtn.disabled) {
          refs.drawBtn.focus({ preventScroll: true });
        } else if (
          lastFocusedElement &&
          document.contains(lastFocusedElement)
        ) {
          lastFocusedElement.focus({ preventScroll: true });
        }
      }, 80);
    }
  }

  function renderDraw() {
    if (state.screen === 'draw' && pendingId() === null && shouldFinalize()) {
      enterFinal(computeFinalReason());
      return;
    }

    const stats = getStats();
    const available = getAvailableIds();

    if (pendingId() !== null) {
      const pendingName = studentName(pendingId());
      const unprocessed = getAllUnprocessedIds();
      slotMachine.showSelection(
        pendingName,
        unprocessed.map(studentName)
      );
      fillResultPanel();
      setDrawButtonState('TIRAGE EN ATTENTE', true);
      openResultModal();
    } else {
      closeResultModal(false);
      slotMachine.renderIdle(available.map(studentName));
      if (stats.remaining === 0) {
        setDrawButtonState('AUCUN ÉLÈVE DISPONIBLE', true);
      } else if (stats.questionsRemaining === 0) {
        setDrawButtonState('PLUS DE QUESTIONS', true);
      } else {
        setDrawButtonState('LANCER LE TIRAGE', false);
      }
    }

    updateStats();
  }

  async function beginDraw() {
    if (isDrawing || pendingId() !== null) return;
    if (state.screen !== 'draw') return;

    const available = getAvailableIds();
    if (!available.length) {
      enterFinal('students');
      return;
    }
    if (state.usedQuestions.length >= DATA.TOTAL_QUESTIONS) {
      enterFinal('questions');
      return;
    }

    sound.init();
    sound.click();
    isDrawing = true;
    slotMachine.setSound(sound);
    refs.drawBtn.classList.add('is-spinning');
    setDrawButtonState('TIRAGE EN COURS…', true);

    const targetId = available[randomIndex(available.length)];
    const targetName = studentName(targetId);
    const poolNames = available.map(studentName);

    try {
      const completed = await slotMachine.spin(targetName, poolNames);
      if (!completed) {
        renderDraw();
        return;
      }
      state.pendingStudentId = targetId;
      persist();
      renderDraw();
      announce(
        `${targetName} vient d'être sélectionné(e). Confirme sa présence ou signale son absence.`
      );

      window.setTimeout(() => {
        if (pendingId() === null) return;
        const nameRect = refs.resultName.getBoundingClientRect();
        celebration.burst({
          x: nameRect.left + nameRect.width / 2,
          y: nameRect.top + nameRect.height / 2,
          count: 140,
          speed: 13,
          spread: Math.PI * 1.8
        });
        celebration.burst({
          x: window.innerWidth / 2,
          y: window.innerHeight * 0.34,
          count: 60,
          speed: 9,
          spread: Math.PI * 1.2
        });
      }, 280);
    } catch (error) {
      console.error('Erreur pendant le tirage.', error);
      showToast("Le tirage n'a pas pu se terminer. Réessaie.", 'warning');
      renderDraw();
    } finally {
      isDrawing = false;
      refs.drawBtn.classList.remove('is-spinning');
      if (pendingId() === null) {
        setDrawButtonState('LANCER LE TIRAGE', false);
      }
      updateStats();
    }
  }

  function confirmPresent() {
    const id = pendingId();
    if (id === null) return;
    if (state.absent.includes(id)) {
      showToast('Cet élève est marqué(e) absent(e).', 'warning');
      return;
    }

    sound.init();
    sound.click();
    if (!state.participants.includes(id)) {
      state.participants.push(id);
    }
    state.pendingStudentId = null;
    state.currentStudentId = id;
    state.currentQuestionId = null;
    state.selectedAnswer = null;
    state.screen = 'questions';
    persist();
    closeResultModal(false);
    updateSessionLists();

    if (state.usedQuestions.length >= DATA.TOTAL_QUESTIONS) {
      enterFinal('questions');
      return;
    }

    showScreen('questions');
    renderQuestions();
    announce(
      `Tour confirmé pour ${studentName(id)}. Choisis maintenant une question.`
    );
    showToast(`C'est parti pour ${studentName(id)} !`);
    window.setTimeout(() => {
      const firstAvailable = refs.questionGrid.querySelector(
        '.question-tile:not(:disabled)'
      );
      if (firstAvailable) firstAvailable.focus({ preventScroll: true });
    }, 450);
  }

  function requestAbsence() {
    const id = pendingId();
    if (id === null) return;
    const name = studentName(id);
    confirmReturnFocus = refs.absentBtn;
    openConfirm({
      kicker: 'ABSENCE',
      title: `Marquer ${name} absent(e) ?`,
      message:
        'Cet élève sera retiré(e) définitivement du tirage pour cette session. Aucune question ne sera consommée.',
      acceptLabel: 'OUI, ABSENT(E)',
      tone: 'danger',
      icon: 'icon-user-x',
      onAccept: () => markPendingAbsent(id)
    });
  }

  function markPendingAbsent(id) {
    if (pendingId() !== id) return;
    if (!state.absent.includes(id)) state.absent.push(id);
    state.pendingStudentId = null;
    state.currentStudentId = null;
    state.currentQuestionId = null;
    state.selectedAnswer = null;
    state.screen = 'draw';
    persist();
    sound.absent();
    closeResultModal(false);
    updateSessionLists();

    const name = studentName(id);
    announce(
      `${name} est marqué(e) absent(e) et ne sera plus sélectionné(e).`
    );
    showToast(`${name} retiré(e) du tirage. Aucune question consommée.`, 'warning');

    if (shouldFinalize()) {
      enterFinal(computeFinalReason());
      return;
    }

    showScreen('draw');
    renderDraw();
    window.setTimeout(() => {
      if (!refs.drawBtn.disabled) {
        refs.drawBtn.focus({ preventScroll: true });
      }
    }, 350);
  }

  /* -------------------------------------------------------
     Questions et correction
     ------------------------------------------------------- */

  function renderQuestions() {
    if (state.screen === 'questions' &&
        state.usedQuestions.length >= DATA.TOTAL_QUESTIONS) {
      enterFinal('questions');
      return;
    }

    if (state.currentStudentId === null) {
      state.screen = 'draw';
      persist();
      showScreen('draw');
      renderDraw();
      return;
    }

    refs.questionStudentName.textContent = studentName(state.currentStudentId);
    refs.questionGrid.innerHTML = '';
    const fragment = document.createDocumentFragment();

    DATA.QUESTIONS.forEach((question, index) => {
      const used = state.usedQuestions.includes(question.id);
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `question-tile${used ? ' is-used' : ''}`;
      tile.dataset.questionId = String(question.id);
      tile.style.setProperty('--delay', `${Math.min(index * 0.022, 0.52)}s`);
      tile.setAttribute(
        'aria-label',
        `Question ${question.id}${used ? ', déjà utilisée' : ', disponible'}`
      );
      if (used) tile.disabled = true;

      const number = document.createElement('span');
      number.className = 'question-tile-number';
      number.textContent = String(question.id).padStart(2, '0');

      const label = document.createElement('span');
      label.className = 'question-tile-label';
      label.textContent = used ? 'Déjà utilisée' : 'Question';

      tile.append(number, label);

      if (used) {
        const mark = document.createElement('span');
        mark.className = 'used-mark';
        mark.innerHTML =
          '<svg class="icon" aria-hidden="true"><use href="#icon-check"></use></svg>';
        tile.appendChild(mark);
      } else {
        tile.addEventListener('click', () => selectQuestion(question.id));
        bindTileTilt(tile);
      }

      fragment.appendChild(tile);
    });

    refs.questionGrid.appendChild(fragment);
    updateStats();
    updateSessionLists();
  }

  function bindTileTilt(tile) {
    if (reducedMotion) return;
    tile.addEventListener('pointermove', (event) => {
      if (tile.disabled) return;
      const rect = tile.getBoundingClientRect();
      const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
      const relativeY = (event.clientY - rect.top) / rect.height - 0.5;
      tile.style.setProperty('--tilt-y', `${(relativeX * 5).toFixed(2)}deg`);
      tile.style.setProperty('--tilt-x', `${(-relativeY * 5).toFixed(2)}deg`);
    });
    tile.addEventListener('pointerleave', () => {
      tile.style.removeProperty('--tilt-y');
      tile.style.removeProperty('--tilt-x');
    });
  }

  function focusFirstQuestion() {
    window.setTimeout(() => {
      const first = refs.questionGrid.querySelector(
        '.question-tile:not(:disabled)'
      );
      if (first && state.screen === 'questions') {
        first.focus({ preventScroll: true });
      }
    }, 420);
  }

  function selectQuestion(questionId) {
    if (state.screen !== 'questions') return;
    if (state.currentStudentId === null) return;
    if (state.usedQuestions.includes(questionId)) {
      showToast('Cette question a déjà été utilisée.', 'warning');
      return;
    }
    if (state.currentQuestionId !== null) return;

    const question = questionById(questionId);
    if (!question) return;

    sound.click();
    state.screen = 'question';
    state.currentQuestionId = questionId;
    state.selectedAnswer = null;
    persist();

    quiz.openQuestion(question, null, { focus: true });
    syncModalBodyState();
    announce(
      `Question ${String(questionId).padStart(2, '0')} sélectionnée. Trois réponses sont proposées.`
    );
  }

  function cancelQuestionSelection() {
    if (state.screen !== 'question') return;
    const questionId = state.currentQuestionId;
    state.screen = 'questions';
    state.currentQuestionId = null;
    state.selectedAnswer = null;
    persist();
    quiz.closeQuestion();
    syncModalBodyState();
    announce('Question refermée. Choisis une autre question.');
    window.setTimeout(() => {
      const tile = refs.questionGrid.querySelector(
        `[data-question-id="${questionId}"]`
      );
      if (tile && !tile.disabled) tile.focus({ preventScroll: true });
    }, 100);
  }

  function validateAnswer(question, selectedAnswer) {
    if (state.screen !== 'question') return;
    if (state.currentQuestionId !== question.id) return;
    if (!['A', 'B', 'C'].includes(selectedAnswer)) return;
    if (state.usedQuestions.includes(question.id)) return;

    const isCorrect = selectedAnswer === question.correct;
    state.usedQuestions.push(question.id);
    state.selectedAnswer = selectedAnswer;
    state.screen = 'feedback';
    persist();
    updateStats();
    updateSessionLists();

    quiz.showFeedback(
      question,
      selectedAnswer,
      isCorrect,
      studentName(state.currentStudentId)
    );
    syncModalBodyState();

    announce(
      isCorrect
        ? 'Excellente réponse. La correction et les explications sont affichées.'
        : "Ce n'est pas la bonne réponse. La correction et les explications sont affichées."
    );

    if (isCorrect) {
      sound.correct();
      window.setTimeout(() => {
        const icon = document.getElementById('feedbackIcon');
        const rect = icon.getBoundingClientRect();
        celebration.burst({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          count: 110,
          speed: 11,
          spread: Math.PI * 1.9
        });
      }, 420);
    } else {
      sound.wrong();
    }
  }

  function finishFeedback() {
    if (state.screen !== 'feedback') return;
    sound.click();
    quiz.closeAll();
    syncModalBodyState();

    state.currentStudentId = null;
    state.currentQuestionId = null;
    state.selectedAnswer = null;

    if (shouldFinalize()) {
      enterFinal(computeFinalReason());
      return;
    }

    state.screen = 'draw';
    persist();
    showScreen('draw');
    renderDraw();
    updateSessionLists();
    window.setTimeout(() => {
      if (!refs.drawBtn.disabled) {
        refs.drawBtn.focus({ preventScroll: true });
      }
    }, 380);
  }

  /* -------------------------------------------------------
     Fin de session
     ------------------------------------------------------- */

  function enterFinal(reason) {
    const finalReason = reason || computeFinalReason();
    closeResultModal(false);
    quiz.closeAll();
    closeConfirm(false);
    closeDrawer(false);
    syncModalBodyState();

    state.pendingStudentId = null;
    state.currentStudentId = null;
    state.currentQuestionId = null;
    state.selectedAnswer = null;
    state.screen = 'final';
    state.finalReason = finalReason;
    persist();

    showScreen('final');
    renderFinal(finalReason);
    announce(
      'Bravo à toute la classe. Le challenge est terminé. Le bilan de la session est affiché.'
    );
    window.setTimeout(() => {
      refs.restartBtn.focus({ preventScroll: true });
    }, 850);
  }

  function renderFinal(reason) {
    const stats = getStats();
    const finalReason = reason || state.finalReason || computeFinalReason();
    refs.finalParticipants.textContent = String(stats.participants);
    refs.finalQuestions.textContent = String(stats.questions);
    refs.finalAbsents.textContent = String(stats.absent);

    fillNameChips(
      refs.finalParticipantsList,
      state.participants,
      'Aucun participant.'
    );
    fillNameChips(
      refs.finalAbsentsList,
      state.absent,
      'Aucun élève absent.'
    );
    refs.finalParticipantsCount.textContent = String(stats.participants);
    refs.finalAbsentsCount.textContent = String(stats.absent);

    const messages = {
      both:
        'Les 29 questions et tous les élèves de la classe ont été traités. Une session complète !',
      questions:
        'Les 29 questions ont été utilisées. Le challenge se termine ici, même s’il reste des élèves dans le tirage.',
      students:
        'Tous les élèves ont été tirés au sort. Les questions restantes n’ont pas été utilisées.'
    };
    refs.finalReason.textContent = messages[finalReason] || messages.students;

    const completion = document.querySelector('.completion-value');
    if (completion) {
      const radius = 76;
      const circumference = 2 * Math.PI * radius;
      completion.style.strokeDasharray = String(circumference);
      completion.style.strokeDashoffset = String(circumference);
      requestAnimationFrame(() => {
        window.setTimeout(() => {
          completion.style.strokeDashoffset = '0';
        }, 220);
      });
    }

    if (!finalCelebrated) {
      finalCelebrated = true;
      celebration.burst({
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.32,
        count: 120,
        speed: 14,
        spread: Math.PI * 1.9
      });
      celebration.rain(2600);
      sound.final();
    }
  }

  function requestReset() {
    if (!state.started) return;
    confirmReturnFocus = document.activeElement;
    openConfirm({
      kicker: 'RÉINITIALISATION',
      title: 'Recommencer le challenge ?',
      message:
        'Toute la progression sera effacée : participants, absences et questions utilisées. Les 29 élèves et les 29 questions redeviendront disponibles.',
      acceptLabel: 'TOUT RÉINITIALISER',
      tone: 'danger',
      icon: 'icon-rotate',
      onAccept: resetSession
    });
  }

  function resetSession() {
    Store.clearState();
    state = Store.createFreshState();
    finalCelebrated = false;
    isDrawing = false;
    if (slotMachine) slotMachine.cancel();
    quiz.closeAll();
    closeResultModal(false);
    closeConfirm(false);
    closeDrawer(false);
    syncModalBodyState();
    showScreen('welcome');
    updateStats();
    updateSessionLists();
    refs.slotMachine.classList.remove('is-spinning', 'is-result', 'is-impact');
    refs.drawBtn.classList.remove('is-spinning');
    setDrawButtonState('LANCER LE TIRAGE', false);
    announce(
      'Session réinitialisée. Tous les élèves et toutes les questions sont de nouveau disponibles.'
    );
    showToast('Nouvelle session prête. Tous les élèves sont disponibles.');
    window.setTimeout(() => {
      refs.startBtn.focus({ preventScroll: true });
    }, 450);
  }

  /* -------------------------------------------------------
     Confirmation
     ------------------------------------------------------- */

  function openConfirm(options) {
    confirmAction = options.onAccept || null;
    refs.confirmCard.classList.toggle('is-danger', options.tone === 'danger');
    refs.confirmKicker.textContent = options.kicker || 'CONFIRMATION';
    refs.confirmTitle.textContent = options.title;
    refs.confirmMessage.textContent = options.message;
    refs.confirmAccept.textContent = options.acceptLabel || 'CONFIRMER';
    refs.confirmAccept.className = `btn ${
      options.tone === 'danger' ? 'btn-danger' : 'btn-primary'
    }`;
    const use = refs.confirmIcon.querySelector('use');
    if (use) {
      use.setAttribute('href', `#${options.icon || 'icon-alert'}`);
    }
    refs.confirmModal.hidden = false;
    syncModalBodyState();
    window.setTimeout(() => {
      refs.confirmCancel.focus({ preventScroll: true });
    }, 120);
  }

  function closeConfirm(restoreFocus = true) {
    if (refs.confirmModal.hidden) return;
    refs.confirmModal.hidden = true;
    confirmAction = null;
    syncModalBodyState();
    if (restoreFocus && confirmReturnFocus && document.contains(confirmReturnFocus)) {
      const target = confirmReturnFocus;
      window.setTimeout(() => target.focus({ preventScroll: true }), 60);
    }
    confirmReturnFocus = null;
  }

  function acceptConfirm() {
    const action = confirmAction;
    closeConfirm(false);
    if (typeof action === 'function') action();
  }

  /* -------------------------------------------------------
     Bilan latéral
     ------------------------------------------------------- */

  function openDrawer() {
    if (drawerCloseTimer) {
      window.clearTimeout(drawerCloseTimer);
      drawerCloseTimer = null;
    }
    updateSessionLists();
    updateStats();
    refs.sessionBackdrop.hidden = false;
    refs.sessionDrawer.hidden = false;
    refs.sessionDrawer.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      refs.sessionDrawer.classList.add('is-open');
      syncModalBodyState();
    });
    window.setTimeout(() => {
      refs.sessionClose.focus({ preventScroll: true });
    }, 180);
  }

  function closeDrawer(restoreFocus = true) {
    if (refs.sessionDrawer.hidden) return;
    refs.sessionDrawer.classList.remove('is-open');
    refs.sessionDrawer.setAttribute('aria-hidden', 'true');
    refs.sessionBackdrop.hidden = true;
    syncModalBodyState();
    drawerCloseTimer = window.setTimeout(() => {
      refs.sessionDrawer.hidden = true;
      drawerCloseTimer = null;
      syncModalBodyState();
    }, 430);
    if (restoreFocus) {
      window.setTimeout(() => {
        refs.sessionToggle.focus({ preventScroll: true });
      }, 120);
    }
  }

  /* -------------------------------------------------------
     Plein écran, son, clavier
     ------------------------------------------------------- */

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      showToast(
        "Le plein écran n'est pas disponible dans ce navigateur.",
        'warning'
      );
    }
    updateFullscreenUI();
  }

  function toggleSound() {
    settings.soundEnabled = !settings.soundEnabled;
    sound.setEnabled(settings.soundEnabled);
    Store.saveSettings(settings);
    updateSoundUI();
    if (settings.soundEnabled) {
      sound.init();
      sound.click();
      showToast('Son activé.');
    } else {
      showToast('Son coupé.', 'warning');
    }
  }

  function trapFocus(event, container) {
    const focusable = Array.from(
      container.querySelectorAll(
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

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      if (!refs.confirmModal.hidden) {
        event.preventDefault();
        closeConfirm(true);
        return;
      }
      if (
        !refs.sessionDrawer.hidden &&
        refs.sessionDrawer.classList.contains('is-open')
      ) {
        event.preventDefault();
        closeDrawer(true);
        return;
      }
      return;
    }

    if (event.key === 'Tab') {
      if (!refs.confirmModal.hidden) {
        trapFocus(event, refs.confirmModal);
        return;
      }
      if (!refs.resultModal.hidden) {
        trapFocus(event, refs.resultModal);
      }
      return;
    }

    if (
      (event.code === 'Space' || event.key === ' ') &&
      state.screen === 'draw' &&
      pendingId() === null &&
      refs.resultModal.hidden &&
      refs.confirmModal.hidden &&
      refs.sessionDrawer.hidden &&
      !refs.drawBtn.disabled
    ) {
      const tag = document.activeElement?.tagName;
      if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA') {
        return;
      }
      event.preventDefault();
      beginDraw();
    }
  }

  /* -------------------------------------------------------
     Restauration de session
     ------------------------------------------------------- */

  function restoreSession() {
    updateSoundUI();
    updateFullscreenUI();
    updateSessionLists();
    updateStats();

    if (state.screen === 'welcome') {
      showScreen('welcome');
      return;
    }

    if (state.screen === 'draw') {
      if (shouldFinalize()) {
        enterFinal(computeFinalReason());
        return;
      }
      showScreen('draw');
      renderDraw();
      return;
    }

    if (state.screen === 'questions') {
      showScreen('questions');
      renderQuestions();
      focusFirstQuestion();
      return;
    }

    if (state.screen === 'question' || state.screen === 'feedback') {
      showScreen('questions');
      renderQuestions();
      const question = questionById(state.currentQuestionId);
      if (!question) {
        state.screen = 'draw';
        state.currentQuestionId = null;
        state.selectedAnswer = null;
        persist();
        showScreen('draw');
        renderDraw();
        return;
      }

      if (state.screen === 'question') {
        quiz.openQuestion(question, state.selectedAnswer, { focus: false });
        syncModalBodyState();
        window.setTimeout(() => {
          const selected = document.querySelector(
            `#answerList [data-answer="${state.selectedAnswer}"]`
          );
          const first = document.querySelector('#answerList [data-answer]');
          (selected || first)?.focus({ preventScroll: true });
        }, 500);
      } else {
        quiz.showFeedback(
          question,
          state.selectedAnswer || question.correct,
          state.selectedAnswer === question.correct,
          studentName(state.currentStudentId)
        );
        syncModalBodyState();
      }
      return;
    }

    if (state.screen === 'final') {
      showScreen('final');
      renderFinal(state.finalReason);
    }
  }

  /* -------------------------------------------------------
     Initialisation
     ------------------------------------------------------- */

  function bindEvents() {
    refs.startBtn.addEventListener('click', () => {
      sound.init();
      sound.click();
      state = Store.createFreshState();
      state.started = true;
      state.screen = 'draw';
      finalCelebrated = false;
      persist();
      showScreen('draw');
      renderDraw();
      announce(
        'Le challenge commence. La machine est prête pour le premier tirage.'
      );
      window.setTimeout(() => {
        if (!refs.drawBtn.disabled) {
          refs.drawBtn.focus({ preventScroll: true });
        }
      }, 500);
    });

    refs.drawBtn.addEventListener('click', beginDraw);
    refs.presentBtn.addEventListener('click', confirmPresent);
    refs.absentBtn.addEventListener('click', requestAbsence);
    refs.restartBtn.addEventListener('click', requestReset);
    refs.resetTopBtn.addEventListener('click', requestReset);
    refs.confirmCancel.addEventListener('click', () => closeConfirm(true));
    refs.confirmAccept.addEventListener('click', acceptConfirm);
    refs.soundToggle.addEventListener('click', toggleSound);
    refs.fullscreenToggle.addEventListener('click', toggleFullscreen);
    refs.sessionToggle.addEventListener('click', () => {
      if (
        !refs.sessionDrawer.hidden &&
        refs.sessionDrawer.classList.contains('is-open')
      ) {
        closeDrawer(true);
      } else {
        openDrawer();
      }
    });
    refs.sessionClose.addEventListener('click', () => closeDrawer(true));
    refs.sessionBackdrop.addEventListener('click', () => closeDrawer(true));
    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('fullscreenchange', updateFullscreenUI);

    motionQuery.addEventListener?.('change', (event) => {
      reducedMotion = event.matches;
      slotMachine.setReducedMotion(reducedMotion);
      celebration.setReducedMotion(reducedMotion);
      ambient.setReducedMotion(reducedMotion);
    });

    window.addEventListener('beforeunload', () => {
      if (state.started) persist();
    });
  }

  function init() {
    slotMachine = new window.SlotMachine(refs.slotMachine, {
      reducedMotion,
      sound
    });
    celebration = new window.CelebrationEngine(
      refs.confettiCanvas,
      reducedMotion
    );
    ambient = new window.AmbientField(refs.ambientCanvas, reducedMotion);

    quiz = new window.QuizView({
      sound,
      onSelectAnswer: (letter) => {
        if (state.screen !== 'question') return;
        state.selectedAnswer = letter;
        persist();
      },
      onValidate: validateAnswer,
      onContinue: finishFeedback,
      onClose: cancelQuestionSelection
    });

    bindEvents();
    restoreSession();

    let bpm = 88;
    window.setInterval(() => {
      if (reducedMotion) return;
      bpm = 82 + Math.floor(Math.random() * 12);
      if (refs.heroBpm) refs.heroBpm.textContent = String(bpm);
    }, 3200);
  }

  init();
})();
