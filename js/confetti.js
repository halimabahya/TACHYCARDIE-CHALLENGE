/**
 * Moteur de particules maison, léger et sans dépendance externe.
 */
(function () {
  'use strict';

  const PALETTE = [
    '#43e8d1',
    '#67a2ff',
    '#9a7bff',
    '#ff7fb8',
    '#ffd479',
    '#b6fff3'
  ];

  class CelebrationEngine {
    constructor(canvas, reducedMotion) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.reducedMotion = Boolean(reducedMotion);
      this.particles = [];
      this.running = false;
      this.frame = null;
      this.lastTime = 0;
      this.dpr = 1;
      this._resize = this._resize.bind(this);
      this._loop = this._loop.bind(this);
      window.addEventListener('resize', this._resize, { passive: true });
      this._resize();
    }

    _resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    setReducedMotion(value) {
      this.reducedMotion = Boolean(value);
    }

    burst(options = {}) {
      if (this.reducedMotion) return;
      const x =
        typeof options.x === 'number' ? options.x : this.width / 2;
      const y =
        typeof options.y === 'number' ? options.y : this.height * 0.36;
      const count = Math.max(20, Math.min(220, options.count || 100));
      const spread = options.spread || Math.PI * 1.65;
      const angle = options.angle ?? -Math.PI / 2;
      const speed = options.speed || 12;

      for (let index = 0; index < count; index += 1) {
        const theta = angle + (Math.random() - 0.5) * spread;
        const velocity = speed * (0.35 + Math.random() * 0.9);
        const size = 2.5 + Math.random() * 5;
        this.particles.push({
          x,
          y,
          vx: Math.cos(theta) * velocity,
          vy: Math.sin(theta) * velocity,
          gravity: 0.28 + Math.random() * 0.12,
          drag: 0.986,
          size,
          width: size * (0.7 + Math.random() * 1.8),
          color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.25,
          shape: Math.random() > 0.68 ? 'circle' : 'rect',
          opacity: 1,
          decay: 0.004 + Math.random() * 0.004,
          wobble: Math.random() * Math.PI * 2
        });
      }
      this._start();
    }

    rain(duration = 2200) {
      if (this.reducedMotion) return;
      const startedAt = performance.now();
      const fire = () => {
        if (performance.now() - startedAt > duration) return;
        this.burst({
          x: this.width * (0.18 + Math.random() * 0.64),
          y: -20,
          count: 32,
          angle: Math.PI / 2,
          spread: Math.PI * 0.8,
          speed: 10
        });
        window.setTimeout(fire, 180);
      };
      fire();
    }

    _start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      this.frame = requestAnimationFrame(this._loop);
    }

    _loop(now) {
      const delta = Math.min(2.2, (now - this.lastTime) / 16.67);
      this.lastTime = now;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      this.particles = this.particles.filter((particle) => {
        particle.vx *= Math.pow(particle.drag, delta);
        particle.vy = particle.vy * Math.pow(particle.drag, delta) +
          particle.gravity * delta;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.rotation += particle.vr * delta;
        particle.wobble += 0.08 * delta;
        particle.opacity -= particle.decay * delta;
        return (
          particle.opacity > 0 &&
          particle.y < this.height + 60 &&
          particle.x > -80 &&
          particle.x < this.width + 80
        );
      });

      for (const particle of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, particle.opacity);
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation);
        ctx.fillStyle = particle.color;
        if (particle.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, particle.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const squash = 0.45 + Math.abs(Math.cos(particle.wobble)) * 0.55;
          ctx.fillRect(
            -particle.width / 2,
            (-particle.size * squash) / 2,
            particle.width,
            particle.size * squash
          );
        }
        ctx.restore();
      }

      if (this.particles.length > 0) {
        this.frame = requestAnimationFrame(this._loop);
      } else {
        this.running = false;
        this.frame = null;
        ctx.clearRect(0, 0, this.width, this.height);
      }
    }
  }

  window.CelebrationEngine = CelebrationEngine;
})();
