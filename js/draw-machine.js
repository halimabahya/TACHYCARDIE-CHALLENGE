/**
 * Machine à sous verticale. Le nom gagnant est choisi avant l'animation,
 * puis le rouleau décélère jusqu'à s'arrêter exactement dessus.
 */
(function () {
  'use strict';

  const VISIBLE_ITEMS = 5;
  const WIN_INDEX = 54;
  const SEQUENCE_LENGTH = 60;

  function shuffle(values) {
    const list = values.slice();
    for (let index = list.length - 1; index > 0; index -= 1) {
      const target = Math.floor(Math.random() * (index + 1));
      [list[index], list[target]] = [list[target], list[index]];
    }
    return list;
  }

  class SlotMachine {
    constructor(root, options = {}) {
      this.root = root;
      this.window = root.querySelector('[data-reel-window]');
      this.track = root.querySelector('[data-reel-track]');
      this.status = root.querySelector('[data-reel-status]');
      this.poolIndicator = root.querySelector('[data-reel-pool]');
      this.idleOverlay = root.querySelector('[data-reel-idle]');
      this.reducedMotion = Boolean(options.reducedMotion);
      this.sound = options.sound || null;
      this.spinning = false;
      this.animationFrame = null;
      this.pool = [];
      this.currentName = null;
      this.renderIdle([]);
    }

    setReducedMotion(value) {
      this.reducedMotion = Boolean(value);
    }

    setSound(sound) {
      this.sound = sound;
    }

    _createItem(name, index) {
      const item = document.createElement('div');
      item.className = 'reel-item';
      const number = document.createElement('span');
      number.className = 'reel-item-index';
      number.textContent = String(index + 1).padStart(2, '0');
      const label = document.createElement('span');
      label.className = 'reel-item-name';
      if (name.length > 21) label.classList.add('is-long');
      else if (name.length > 16) label.classList.add('is-medium');
      label.textContent = name;
      item.append(number, label);
      return item;
    }

    _setTop(offsetPx) {
      this.track.style.transform = `translate3d(0, ${offsetPx}px, 0)`;
    }

    _itemHeight() {
      const first = this.track.querySelector('.reel-item');
      if (first) {
        return first.getBoundingClientRect().height || 72;
      }
      return (this.window.clientHeight || 360) / VISIBLE_ITEMS;
    }

    renderIdle(pool) {
      this.pool = pool.slice();
      this.track.innerHTML = '';
      this.track.classList.remove('is-live');
      this.root.classList.remove('is-spinning', 'is-result', 'is-impact');
      this.idleOverlay.classList.remove('is-hidden');
      this.status.textContent = 'PRÊT POUR LE TIRAGE';
      this.poolIndicator.textContent = `${pool.length} élève${
        pool.length > 1 ? 's' : ''
      } disponible${pool.length > 1 ? 's' : ''}`;

      if (!pool.length) {
        this.status.textContent = 'AUCUN ÉLÈVE DISPONIBLE';
        this.track.innerHTML = '';
        return;
      }

      const names = shuffle(pool);
      const display = [];
      for (let index = 0; index < 12; index += 1) {
        display.push(names[index % names.length]);
      }
      display.forEach((name, index) => {
        this.track.appendChild(this._createItem(name, index));
      });
      this._setTop(0);
      this.idleOverlay.classList.remove('is-hidden');
    }

    _buildSequence(pool, targetName) {
      const sequence = [];
      const used = [];
      const safePool = pool.length ? pool : [targetName];

      for (let index = 0; index < SEQUENCE_LENGTH; index += 1) {
        if (index === WIN_INDEX) {
          sequence.push(targetName);
          continue;
        }
        let candidate = safePool[Math.floor(Math.random() * safePool.length)];
        let guard = 0;
        while (candidate === used[index - 1] && guard < 8) {
          candidate = safePool[Math.floor(Math.random() * safePool.length)];
          guard += 1;
        }
        if (candidate === targetName && index > WIN_INDEX - 8 && index < WIN_INDEX) {
          candidate = safePool.find((name) => name !== targetName) || candidate;
        }
        sequence.push(candidate);
        used.push(candidate);
      }

      this.track.innerHTML = '';
      sequence.forEach((name, index) => {
        const item = this._createItem(name, index);
        if (index === WIN_INDEX) item.classList.add('reel-winner-item');
        this.track.appendChild(item);
      });
      this.track.classList.add('is-live');
      this.idleOverlay.classList.add('is-hidden');
      return sequence;
    }

    async spin(targetName, pool) {
      if (this.spinning) return false;
      if (!targetName || !Array.isArray(pool) || pool.length === 0) return false;

      this.spinning = true;
      this.currentName = targetName;
      this.pool = pool.slice();
      this.root.classList.remove('is-result', 'is-impact');
      this.root.classList.add('is-spinning');
      this.status.textContent = 'SÉLECTION EN COURS…';
      this.poolIndicator.textContent = 'Suspense…';

      const sequence = this._buildSequence(pool, targetName);
      const itemHeight = this._itemHeight();
      const startTop = 0;
      const endTop = -((WIN_INDEX - Math.floor(VISIBLE_ITEMS / 2)) * itemHeight);
      this._setTop(startTop);

      if (this.sound) this.sound.spinStart();

      const duration = this.reducedMotion ? 1200 : 4800;
      const startTime = performance.now();
      let lastItemIndex = -1;

      const animate = (now) => {
        const elapsed = now - startTime;
        const raw = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - raw, 3);
        let position = startTop + (endTop - startTop) * eased;

        if (this.reducedMotion) {
          this.track.style.filter = 'none';
        } else {
          const previousEased =
            1 - Math.pow(1 - Math.max(0, raw - 0.016), 3);
          const velocity = Math.abs(eased - previousEased) * Math.abs(endTop);
          const blur = Math.min(4.2, velocity / 18);
          this.track.style.filter = `blur(${blur.toFixed(2)}px)`;
        }
        this._setTop(position);

        const virtualIndex = Math.min(
          WIN_INDEX,
          Math.floor(Math.abs(position) / Math.max(1, itemHeight))
        );
        if (virtualIndex !== lastItemIndex) {
          lastItemIndex = virtualIndex;
          if (!this.reducedMotion && this.sound) {
            this.sound.tick(1 + (1 - raw) * 8);
          }
        }

        if (raw < 1) {
          this.animationFrame = requestAnimationFrame(animate);
          return;
        }

        this._setTop(endTop);
        this.track.style.filter = 'none';
        this.animationFrame = null;
        this.spinning = false;
        this.root.classList.remove('is-spinning');
        this.root.classList.add('is-result');
        this.status.textContent = 'ÉLÈVE SÉLECTIONNÉ';
        this.poolIndicator.textContent = 'Le hasard a parlé';

        const winner = this.track.children[WIN_INDEX];
        if (winner) winner.classList.add('is-winner');
        if (this.sound) {
          this.sound.stopSuspense();
          this.sound.impact();
        }

        this.root.classList.add('is-impact');
        window.setTimeout(() => {
          this.root.classList.remove('is-impact');
        }, 750);

        return true;
      };

      return new Promise((resolve) => {
        const finish = () => {
          if (this.sound) this.sound.win();
          resolve(sequence[WIN_INDEX] === targetName);
        };
        // L'animation se termine dans la boucle ; on observe la disparition du flag.
        const waitForStop = () => {
          if (!this.spinning) {
            window.setTimeout(finish, 160);
            return;
          }
          window.setTimeout(waitForStop, 80);
        };
        this.animationFrame = requestAnimationFrame(animate);
        waitForStop();
      });
    }

    showSelection(name, pool) {
      this.pool = pool.slice();
      this.currentName = name;
      this._buildSequence(pool.length ? pool : [name], name);
      const itemHeight = this._itemHeight();
      const endTop = -((WIN_INDEX - Math.floor(VISIBLE_ITEMS / 2)) * itemHeight);
      this._setTop(endTop);
      const winner = this.track.children[WIN_INDEX];
      if (winner) winner.classList.add('is-winner');
      this.root.classList.add('is-result');
      this.status.textContent = 'ÉLÈVE SÉLECTIONNÉ';
      this.poolIndicator.textContent = 'En attente de confirmation';
    }

    cancel() {
      if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
      this.spinning = false;
      this.root.classList.remove('is-spinning');
      if (this.sound) this.sound.stopSuspense();
    }
  }

  window.SlotMachine = SlotMachine;
})();
