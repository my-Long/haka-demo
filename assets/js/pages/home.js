/* ==========================================================================
   Lunavia — Figma 首页轻量增强
   Hero 星空层随指针轻微视差；失败或禁用动效时不影响内容与跳转。
   ========================================================================== */

(function (w) {
  'use strict';

  w.App.onReady(function () {
    const reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const noHover = w.matchMedia('(hover: none)').matches;
    if (reduce || noHover) return;

    const hero = w.U.$('.home-hero');
    const visual = w.U.$('.home-hero__visual');
    if (!hero || !visual) return;

    let frame = null;
    let x = 0;
    let y = 0;

    hero.addEventListener('pointermove', function (event) {
      const rect = hero.getBoundingClientRect();
      x = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
      y = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
      if (!frame) frame = requestAnimationFrame(apply);
    });

    hero.addEventListener('pointerleave', function () {
      x = 0;
      y = 0;
      if (!frame) frame = requestAnimationFrame(apply);
    });

    function apply() {
      frame = null;
      visual.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(1.012)';
    }
  });
})(window);
