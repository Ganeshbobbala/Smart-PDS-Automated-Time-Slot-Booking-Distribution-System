(function () {
  'use strict';

  /**
   * Renders real-time flying birds across the sunlit upper sky of the main portal
   * without blocking clicks or covering foreground typography.
   */
  function initSkyBirds() {
    const canvas = document.getElementById('sky-birds-canvas');
    const stage = canvas ? canvas.closest('.smart-hero-stage') : null;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let lastTime = 0;

    function randomBetween(min, max) {
      return min + Math.random() * (max - min);
    }

    const BIRD_SPECS = [
      // Left open sky flock (over PDS warehouse, flying smoothly right)
      { xFrac: 0.14, yFrac: 0.11, dir: 1, span: 22.0, speed: 58, flapRate: 6.4, alpha: 0.90, color: '#17355c', flockPhase: 0.0 },
      { xFrac: 0.23, yFrac: 0.14, dir: 1, span: 18.5, speed: 52, flapRate: 7.2, alpha: 0.82, color: '#1e4270', flockPhase: 1.6 },
      { xFrac: 0.08, yFrac: 0.17, dir: 1, span: 15.0, speed: 46, flapRate: 8.1, alpha: 0.72, color: '#275082', flockPhase: 3.1 },

      // Right open sky pair (over Smart Ration Shop, flying left/right in cross-breeze)
      { xFrac: 0.75, yFrac: 0.09, dir: 1, span: 20.0, speed: 50, flapRate: 6.8, alpha: 0.86, color: '#193a66', flockPhase: 0.9 },
      { xFrac: 0.83, yFrac: 0.13, dir: 1, span: 15.5, speed: 44, flapRate: 7.9, alpha: 0.74, color: '#254c7d', flockPhase: 2.3 },

      // Center high-altitude travelers above hero typography
      { xFrac: 0.42, yFrac: 0.06, dir: 1, span: 12.5, speed: 34, flapRate: 8.8, alpha: 0.58, color: '#2e578a', flockPhase: 3.8 },
      { xFrac: 0.59, yFrac: 0.08, dir: -1, span: 13.5, speed: 36, flapRate: 8.4, alpha: 0.62, color: '#284f80', flockPhase: 2.0 },
      { xFrac: 0.90, yFrac: 0.19, dir: -1, span: 17.5, speed: 48, flapRate: 7.4, alpha: 0.78, color: '#1d3f6b', flockPhase: 4.5 },

      // Incoming bird from left horizon
      { xFrac: 0.01, yFrac: 0.22, dir: 1, span: 19.0, speed: 55, flapRate: 7.0, alpha: 0.84, color: '#1a3b66', flockPhase: 5.2 }
    ];

    const birds = BIRD_SPECS.map((spec) => ({
      x: 0,
      y: 0,
      initialized: false,
      xFrac: spec.xFrac,
      yFrac: spec.yFrac,
      dir: spec.dir,
      span: spec.span,
      speed: spec.speed,
      flapRate: spec.flapRate,
      alpha: spec.alpha,
      color: spec.color,
      wingPhase: spec.flockPhase,
      bobPhase: spec.flockPhase * 0.7,
      glideTimer: randomBetween(0.4, 3.2),
      glideDuration: randomBetween(3.2, 5.0),
      isGliding: false,
      glideMix: 0
    }));

    function resizeCanvas() {
      const nextWidth = Math.max(320, stage.clientWidth || window.innerWidth);
      const nextHeight = Math.max(360, stage.clientHeight || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(nextWidth * dpr);
      canvas.height = Math.round(nextHeight * dpr);

      const prevWidth = width || nextWidth;
      const prevHeight = height || nextHeight;
      width = nextWidth;
      height = nextHeight;

      birds.forEach((bird) => {
        if (!bird.initialized) {
          bird.x = bird.xFrac * width;
          bird.y = Math.max(22, bird.yFrac * height);
          bird.initialized = true;
        } else {
          bird.x = (bird.x / prevWidth) * width;
          bird.y = Math.max(22, (bird.y / prevHeight) * height);
        }
      });
    }

    function wrapBird(bird) {
      const margin = bird.span * 2.5 + 24;
      if (bird.dir > 0 && bird.x > width + margin) {
        bird.x = -margin;
        bird.yFrac = randomBetween(0.06, 0.24);
        bird.y = bird.yFrac * height;
      } else if (bird.dir < 0 && bird.x < -margin) {
        bird.x = width + margin;
        bird.yFrac = randomBetween(0.06, 0.24);
        bird.y = bird.yFrac * height;
      }
    }

    function updateBirds(dt) {
      const thermalScale = Math.max(0.8, Math.min(1.3, height / 760));

      birds.forEach((bird) => {
        bird.x += bird.dir * bird.speed * dt;
        bird.bobPhase += 1.35 * dt;

        // Mostly active flapping bursts interspersed with natural brief glides
        bird.glideTimer += dt;
        if (bird.glideTimer >= bird.glideDuration) {
          bird.glideTimer = 0;
          bird.isGliding = !bird.isGliding;
          bird.glideDuration = bird.isGliding
            ? randomBetween(1.1, 2.0)
            : randomBetween(3.2, 5.4);
        }

        const targetMix = bird.isGliding ? 1 : 0;
        bird.glideMix += (targetMix - bird.glideMix) * Math.min(1, dt * 5.0);

        const effectiveRate = bird.flapRate * (1 - bird.glideMix * 0.7);
        bird.wingPhase += effectiveRate * dt;

        const baseY = Math.max(22, bird.yFrac * height);
        const thermalWave = Math.sin(bird.bobPhase) * (8.5 * thermalScale);
        const flapLift = Math.cos(bird.wingPhase) * (1.8 * (1 - bird.glideMix)) * (bird.span / 18);
        bird.y = baseY + thermalWave + flapLift;

        wrapBird(bird);
      });
    }

    function drawBird(bird) {
      const s = bird.span;
      // -1 = crisp high M-arch upstroke, +1 = deep sweeping downstroke
      const flap = Math.sin(bird.wingPhase);
      const active = 1 - bird.glideMix;
      const glide = bird.glideMix;
      const bodyPitch = -0.06 * Math.cos(bird.bobPhase);

      const nearElbowX = s * (-0.18 - 0.06 * Math.abs(flap));
      const nearElbowY = s * (flap * 0.50 * active - 0.25 * glide - 0.05);
      const nearTipX = s * (-0.82 - 0.08 * (1 - Math.abs(flap)));
      const nearTipY = s * (flap * 0.76 * active - 0.20 * glide - 0.06);

      const farElbowX = s * (0.14 - 0.05 * flap * active);
      const farElbowY = s * (flap * 0.44 * active - 0.30 * glide - 0.16);
      const farTipX = s * (-0.28 - 0.14 * glide);
      const farTipY = s * (flap * 0.68 * active - 0.36 * glide - 0.26);

      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.scale(bird.dir, 1);
      ctx.rotate(bodyPitch);
      ctx.globalAlpha = bird.alpha;
      ctx.fillStyle = bird.color;

      // 1. Far wing (upper/background silhouette)
      ctx.beginPath();
      ctx.moveTo(s * 0.15, -s * 0.05);
      ctx.quadraticCurveTo(farElbowX, farElbowY - s * 0.07, farTipX, farTipY);
      ctx.quadraticCurveTo(farElbowX * 0.85, farElbowY + s * 0.08, s * 0.02, -s * 0.02);
      ctx.closePath();
      ctx.fill();

      // 2. Streamlined bird body, beak, and fanned tail
      ctx.beginPath();
      ctx.moveTo(s * 0.44, -s * 0.03);
      ctx.quadraticCurveTo(s * 0.25, -s * 0.11, s * 0.12, -s * 0.05);
      ctx.lineTo(-s * 0.19, -s * 0.02);
      ctx.lineTo(-s * 0.50, -s * 0.01);
      ctx.lineTo(-s * 0.52, s * 0.11);
      ctx.lineTo(-s * 0.19, s * 0.05);
      ctx.quadraticCurveTo(s * 0.10, s * 0.09, s * 0.44, -s * 0.03);
      ctx.closePath();
      ctx.fill();

      // 3. Near foreground wing
      ctx.beginPath();
      ctx.moveTo(s * 0.09, -s * 0.01);
      ctx.quadraticCurveTo(nearElbowX, nearElbowY - s * 0.08, nearTipX, nearTipY);
      ctx.quadraticCurveTo(nearElbowX * 0.85, nearElbowY + s * 0.12, -s * 0.04, s * 0.04);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    function renderFrame(now) {
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!document.hidden) {
        updateBirds(dt);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < birds.length; i += 1) {
          drawBird(birds[i]);
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    }

    function handleVisibilityChange() {
      if (!document.hidden) {
        lastTime = performance.now();
      }
    }

    resizeCanvas();

    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(resizeCanvas);
      ro.observe(stage);
    } else {
      window.addEventListener('resize', resizeCanvas);
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    rafId = window.requestAnimationFrame(renderFrame);

    window.addEventListener('beforeunload', () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSkyBirds);
  } else {
    initSkyBirds();
  }
})();
