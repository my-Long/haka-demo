/* ==========================================================================
   Lunavia — Starfield 背景
   规范：01号 全站视觉基调 deep celestial night
   - canvas 绘制，pointer-events: none，绝不拦截交互
   - 尊重 prefers-reduced-motion：只画静态星点，不做闪烁与漂移
   ========================================================================== */

(function (w) {
  'use strict';

  const Starfield = {};

  Starfield.mount = function (host) {
    const reduced = w.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const aura = document.createElement('div');
    aura.className = 'bg-aura';
    aura.setAttribute('aria-hidden', 'true');

    const canvas = document.createElement('canvas');
    canvas.className = 'starfield';
    canvas.setAttribute('aria-hidden', 'true');

    (host || document.body).prepend(canvas);
    (host || document.body).prepend(aura);

    const ctx = canvas.getContext('2d');
    let stars = [];
    let raf = null;

    function seed() {
      const dpr = Math.min(w.devicePixelRatio || 1, 2);
      const wpx = w.innerWidth;
      const hpx = w.innerHeight;
      canvas.width = wpx * dpr;
      canvas.height = hpx * dpr;
      canvas.style.width = wpx + 'px';
      canvas.style.height = hpx + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      /* 星点密度按面积换算，移动端自动稀疏 */
      const count = Math.round((wpx * hpx) / 9000);
      stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * wpx,
          y: Math.random() * hpx,
          r: Math.random() * 1.15 + 0.28,
          base: Math.random() * 0.42 + 0.14,
          amp: Math.random() * 0.34,
          speed: Math.random() * 0.0011 + 0.00035,
          phase: Math.random() * Math.PI * 2,
          gold: Math.random() < 0.14,
        });
      }
    }

    function paint(t) {
      const wpx = canvas.width / (Math.min(w.devicePixelRatio || 1, 2));
      const hpx = canvas.height / (Math.min(w.devicePixelRatio || 1, 2));
      ctx.clearRect(0, 0, wpx, hpx);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const a = reduced ? s.base : s.base + Math.sin(t * s.speed + s.phase) * s.amp;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.gold
          ? 'rgba(232, 200, 122, ' + Math.max(0, a) + ')'
          : 'rgba(226, 226, 248, ' + Math.max(0, a) + ')';
        ctx.fill();
      }
    }

    function loop(t) {
      paint(t);
      raf = requestAnimationFrame(loop);
    }

    seed();
    if (reduced) {
      paint(0);
    } else {
      raf = requestAnimationFrame(loop);
    }

    /* 标签页隐藏时停止绘制，节省资源 */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
      } else if (!reduced && !raf) {
        raf = requestAnimationFrame(loop);
      }
    });

    let rt;
    w.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { seed(); if (reduced) paint(0); }, 180);
    });
  };

  w.Starfield = Starfield;
})(window);
