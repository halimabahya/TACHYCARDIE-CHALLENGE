/**
 * Univers sonore synthétisé via Web Audio API.
 * Aucun fichier externe n'est nécessaire : l'expérience reste utilisable hors ligne.
 */
(function () {
  'use strict';

  class SoundKit {
    constructor(enabled) {
      this.enabled = enabled;
      this.ctx = null;
      this.master = null;
      this.suspenseTimer = null;
      this.noiseBuffer = null;
      this._lastTickAt = 0;
    }

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(
          this.enabled ? 0.24 : 0,
          this.ctx.currentTime,
          0.02
        );
      }
      if (!this.enabled) this.stopSuspense();
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      try {
        this.ctx = new AudioContextClass();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? 0.24 : 0;
        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.value = -18;
        compressor.knee.value = 18;
        compressor.ratio.value = 5;
        compressor.attack.value = 0.004;
        compressor.release.value = 0.2;
        this.master.connect(compressor);
        compressor.connect(this.ctx.destination);
        this._createNoiseBuffer();
      } catch (error) {
        this.ctx = null;
        this.master = null;
      }
    }

    _createNoiseBuffer() {
      if (!this.ctx) return;
      const length = Math.floor(this.ctx.sampleRate * 0.35);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let index = 0; index < length; index += 1) {
        data[index] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    _ready() {
      if (!this.enabled) return false;
      if (!this.ctx) this.init();
      if (!this.ctx || !this.master) return false;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    _tone({
      frequency = 440,
      endFrequency = null,
      duration = 0.12,
      type = 'sine',
      volume = 0.18,
      delay = 0,
      attack = 0.006
    }) {
      if (!this._ready()) return;
      const now = this.ctx.currentTime + delay;
      const oscillator = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(Math.max(20, frequency), now);
      if (endFrequency !== null) {
        oscillator.frequency.exponentialRampToValueAtTime(
          Math.max(20, endFrequency),
          now + duration
        );
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, volume),
        now + attack
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(this.master);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.03);
    }

    _noise({
      duration = 0.25,
      volume = 0.09,
      lowpass = 1200,
      delay = 0
    } = {}) {
      if (!this._ready() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime + delay;
      const source = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      source.buffer = this.noiseBuffer;
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(lowpass, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      source.start(now);
      source.stop(now + duration + 0.02);
    }

    click() {
      this._tone({
        frequency: 720,
        endFrequency: 520,
        duration: 0.075,
        type: 'triangle',
        volume: 0.12
      });
    }

    hover() {
      this._tone({
        frequency: 1100,
        duration: 0.03,
        type: 'sine',
        volume: 0.035
      });
    }

    tick(velocity = 1) {
      if (!this.enabled) return;
      const now = performance.now();
      if (now - this._lastTickAt < 42) return;
      this._lastTickAt = now;
      const frequency = 680 + Math.min(500, velocity * 28);
      this._tone({
        frequency,
        endFrequency: frequency * 0.82,
        duration: 0.026,
        type: 'square',
        volume: 0.045
      });
    }

    heartbeat(volume = 0.17) {
      this._tone({
        frequency: 58,
        endFrequency: 42,
        duration: 0.18,
        type: 'sine',
        volume
      });
      this._tone({
        frequency: 48,
        endFrequency: 38,
        duration: 0.16,
        type: 'sine',
        volume: volume * 0.7,
        delay: 0.22
      });
    }

    spinStart() {
      this._noise({ duration: 0.55, volume: 0.13, lowpass: 2600 });
      this._tone({
        frequency: 140,
        endFrequency: 620,
        duration: 0.65,
        type: 'sawtooth',
        volume: 0.07
      });
      this.startSuspense();
    }

    startSuspense() {
      this.stopSuspense();
      if (!this.enabled) return;
      this.heartbeat(0.12);
      this.suspenseTimer = window.setInterval(() => {
        if (!this.enabled) return;
        this.heartbeat(0.13);
      }, 760);
    }

    stopSuspense() {
      if (this.suspenseTimer) {
        window.clearInterval(this.suspenseTimer);
        this.suspenseTimer = null;
      }
    }

    impact() {
      this._tone({
        frequency: 120,
        endFrequency: 48,
        duration: 0.4,
        type: 'sine',
        volume: 0.28
      });
      this._noise({ duration: 0.35, volume: 0.14, lowpass: 900 });
    }

    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((frequency, index) => {
        this._tone({
          frequency,
          duration: 0.42,
          type: 'triangle',
          volume: 0.16,
          delay: index * 0.09
        });
      });
      this._tone({
        frequency: 261.63,
        duration: 0.9,
        type: 'sine',
        volume: 0.11,
        delay: 0.08
      });
    }

    correct() {
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((frequency, index) => {
        this._tone({
          frequency,
          duration: 0.32,
          type: 'sine',
          volume: 0.14,
          delay: index * 0.075
        });
      });
    }

    wrong() {
      this._tone({
        frequency: 220,
        endFrequency: 180,
        duration: 0.28,
        type: 'sine',
        volume: 0.11
      });
      this._tone({
        frequency: 164,
        endFrequency: 138,
        duration: 0.34,
        type: 'sine',
        volume: 0.08,
        delay: 0.14
      });
    }

    absent() {
      this._tone({
        frequency: 150,
        endFrequency: 92,
        duration: 0.3,
        type: 'triangle',
        volume: 0.1
      });
    }

    final() {
      const notes = [392, 523.25, 659.25, 783.99, 1046.5];
      notes.forEach((frequency, index) => {
        this._tone({
          frequency,
          duration: 0.55,
          type: index === notes.length - 1 ? 'sine' : 'triangle',
          volume: 0.12,
          delay: index * 0.13
        });
      });
    }
  }

  window.SoundKit = SoundKit;
})();
