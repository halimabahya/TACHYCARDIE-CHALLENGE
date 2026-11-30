/**
 * Ambiance de fond : poussières lumineuses médicales, très discrètes.
 */
(function () {
  'use strict';

  class AmbientField {
    constructor(canvas, reducedMotion) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.reducedMotion = Boolean(reducedMotion);
      this.particles = [];
      this.running = false;
      this.frame = null;
      this.dpr = 1;
      this.lastTime = 0;
      this._tick = this._tick.bind(this);
      this._resize = this._resize.bind(this);
      window.addEventListener('resize', this._resize, { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.stop();
        else this.start();
      });
      this._resize();
      this._build();
      this.start();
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

    _build() {
      const density = Math.max(24, Math.min(66, Math.floor(this.width / 28)));
      this.particles = Array.from({ length: density }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: 0.4 + Math.random() * 1.35,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.025 - Math.random() * 0.1,
        alpha: 0.05 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        speed: 0.002 + Math.random() * 0.006,
        hue: Math.random() > 0.72 ? '154, 255, 235' : '109, 158, 255'
      }));
    }

    start() {
      if (this.running || this.reducedMotion) {
        this._renderStatic();
        return;
      }
      this.running = true;
      this.lastTime = performance.now();
      this.frame = requestAnimationFrame(this._tick);
    }

    stop() {
      this.running = false;
      if (this.frame) cancelAnimationFrame(this.frame);
      this.frame = null;
    }

    setReducedMotion(value) {
      this.reducedMotion = Boolean(value);
      this.stop();
      if (this.reducedMotion) this._renderStatic();
      else this.start();
    }

    _renderStatic() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      for (const particle of this.particles) {
        this.ctx.beginPath();
        this.ctx.fillStyle = `rgba(${particle.hue}, ${particle.alpha})`;
        this.ctx.arc(
          particle.x,
          particle.y,
          particle.radius,
          0,
          Math.PI * 2
        );
        this.ctx.fill();
      }
    }

    _tick(now) {
      const delta = Math.min(2, (now - this.lastTime) / 16.67);
      this.lastTime = now;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      for (const particle of this.particles) {
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.phase += particle.speed * delta;

        if (particle.y < -10) {
          particle.y = this.height + 8;
          particle.x = Math.random() * this.width;
        }
        if (particle.x < -10) particle.x = this.width + 8;
        if (particle.x > this.width + 10) particle.x = -8;

        const glow = 0.55 + Math.sin(particle.phase) * 0.45;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${particle.hue}, ${particle.alpha * glow})`;
        ctx.arc(
          particle.x,
          particle.y,
          particle.radius,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      this.frame = requestAnimationFrame(this._tick);
    }
  }

  window.AmbientField = AmbientField;
})();
