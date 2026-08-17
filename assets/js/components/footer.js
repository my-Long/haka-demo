/* ==========================================================================
   Lunavia — 全站页脚
   规范：01全站结构 + 12号 §11（Stripe 审核必须能在站内抓到的 6 个页面）
   红线：
   - 6 个法律/信任页面链接必须出现在每一页的页脚，且移动端可点击（触控区 ≥44px）
   - 必须有一句 AI 内容与娱乐用途免责声明
   - 不得出现 fortune telling / psychic / prediction 等表达
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;

  const EXPLORE = [
    { label: 'Tarot Reading',    href: CFG.routes.tarot },
    { label: 'Zodiac Analysis',  href: CFG.routes.zodiac },
    { label: 'AI Guides',        href: CFG.routes.guides },
  ];

  const ACCOUNT = [
    { label: 'My Account',       href: CFG.routes.account },
    { label: 'Add Gold Coins',   href: CFG.routes.addCoins },
    { label: 'Recent Content',   href: CFG.routes.account + '#recent' },
  ];

  /* 顺序与 12号 §11 一致，缺一不可 */
  const LEGAL = [
    { label: 'Terms of Service', href: CFG.routes.terms },
    { label: 'Privacy Policy',   href: CFG.routes.privacy },
    { label: 'Payment Terms',    href: CFG.routes.paymentTerms },
    { label: 'Refund Policy',    href: CFG.routes.refund },
    { label: 'AI Disclaimer',    href: CFG.routes.aiDisclaimer },
    { label: 'Contact',          href: CFG.routes.contact },
  ];

  function column(title, items) {
    const ul = w.U.el('ul', { class: 'footer-col__list' });
    items.forEach(function (i) {
      ul.appendChild(w.U.el('li', {}, w.U.el('a', { href: i.href }, w.U.t(i.label))));
    });
    return w.U.el('div', { class: 'footer-col' }, [
      w.U.el('div', { class: 'footer-col__title', text: w.U.t(title) }),
      ul,
    ]);
  }

  const Footer = {};

  Footer.mount = function (host) {
    const brandCol = w.U.el('div', { class: 'footer-brand' });
    brandCol.innerHTML =
      '<a class="brand" href="' + CFG.routes.home + '">' +
      '<svg class="brand__mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<circle cx="16" cy="16" r="12.4" stroke="#8B7BD8" stroke-width="1.3"/>' +
      '<path d="M21.6 20.4A8.2 8.2 0 0 1 12.2 8.6a8.6 8.6 0 1 0 9.4 11.8z" fill="#E8C87A"/>' +
      '</svg><span class="brand__name">' + CFG.brand.name + '</span></a>' +
      '<p class="footer-brand__desc">' + w.U.t(CFG.brand.positioning) + '. ' + w.U.t(CFG.brand.tagline) + '</p>';

    const grid = w.U.el('div', { class: 'footer-grid' }, [
      brandCol,
      column('Explore', EXPLORE),
      column('Account', ACCOUNT),
      column('Legal', LEGAL),
    ]);

    const aiLink = '<a href="' + CFG.routes.aiDisclaimer + '">' + w.U.t('AI Disclaimer') + '</a>';
    const disclaimer = w.U.el('div', { class: 'footer-disclaimer' });
    disclaimer.innerHTML = w.U.t(
      'Lunavia provides AI-generated interpretive content for self-reflection and entertainment purposes only. ' +
      'It is not professional psychological, medical, legal, or financial guidance, and it does not determine outcomes or events. ' +
      'You remain responsible for your own decisions. Read the full {link}.',
      { link: aiLink }
    );

    const bottom = w.U.el('div', { class: 'footer-bottom' }, [
      w.U.el('p', { text: w.U.t('© {year} {company}. All rights reserved.', { year: new Date().getFullYear(), company: CFG.legal.company_name }) }),
      w.U.el('p', { text: w.U.t('Gold Coins are a virtual in-site credit with no cash value outside Lunavia.') }),
    ]);

    const footer = w.U.el('footer', { class: 'site-footer' }, [
      w.U.el('div', { class: 'container container--wide' }, [grid, disclaimer, bottom]),
    ]);

    (host || document.body).appendChild(footer);
    return footer;
  };

  w.Footer = Footer;
})(window);
