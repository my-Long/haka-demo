/* ==========================================================================
   Lunavia — 法律与信任页面共享控制器
   一个控制器渲染 6 个页面，靠 <body data-legal="terms|privacy|..."> 区分。
   这样做的原因：这 6 页文案口径必须完全一致，分散写在 6 个 HTML 里迟早会漂。
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;

  const ORDER = [
    { id: 'terms',          label: U.t('Terms of Service'), href: CFG.routes.terms },
    { id: 'privacy',        label: U.t('Privacy Policy'),   href: CFG.routes.privacy },
    { id: 'payment-terms',  label: U.t('Payment Terms'),    href: CFG.routes.paymentTerms },
    { id: 'refund-policy',  label: U.t('Refund Policy'),    href: CFG.routes.refund },
    { id: 'ai-disclaimer',  label: U.t('AI Disclaimer'),    href: CFG.routes.aiDisclaimer },
    { id: 'contact',        label: U.t('Contact'),          href: CFG.routes.contact },
  ];

  function renderBlocks(blocks) {
    return blocks.map(function (b) {
      if (b.type === 'ul') {
        return w.U.el('ul', {}, b.items.map((t) => w.U.el('li', { text: w.fillPlaceholders(t) })));
      }
      return w.U.el('p', { text: w.fillPlaceholders(b.text) });
    });
  }

  w.App.onReady(function () {
    const key = document.body.getAttribute('data-legal');
    const docSrc = (U.lang() === 'zh' && w.LEGAL_CONTENT_ZH && w.LEGAL_CONTENT_ZH[key]) ? w.LEGAL_CONTENT_ZH : w.LEGAL_CONTENT;
    const doc = docSrc[key];
    const root = document.getElementById('legalRoot');
    if (!doc || !root) return;

    document.title = doc.title + ' — ' + CFG.brand.name;

    /* ---------------- Hero ---------------- */
    const meta = w.U.el('div', { class: 'legal-meta' });
    if (!doc.noEffectiveDate) {
      meta.appendChild(w.U.el('span', { class: 'badge badge--muted', text: U.t('Effective Date: ') + CFG.legal.effective_date }));
    }
    meta.appendChild(w.U.el('span', { class: 'badge badge--muted', text: CFG.brand.name + ' — ' + w.U.t(CFG.brand.positioning) }));

    const hero = w.U.el('section', { class: 'legal-hero' }, [
      w.U.el('div', { class: 'container' }, [
        w.U.el('h1', { text: doc.title }),
        w.U.el('p', { class: 'legal-hero__summary', text: doc.summary }),
        meta,
      ]),
    ]);
    root.appendChild(hero);

    /* ---------------- 六页互跳 ---------------- */
    const switcher = w.U.el('div', { class: 'legal-switch' });
    ORDER.forEach(function (o) {
      switcher.appendChild(w.U.el('a', {
        href: o.href,
        class: o.id === key ? 'is-current' : '',
        'aria-current': o.id === key ? 'page' : null,
      }, o.label));
    });
    root.appendChild(w.U.el('div', { class: 'container' }, switcher));

    /* ---------------- 正文 ---------------- */
    const body = w.U.el('div', { class: 'legal-body' });

    if (key === 'contact') body.appendChild(contactCard());

    if (doc.intro && doc.intro.length) {
      body.appendChild(w.U.el('div', { class: 'legal-intro' }, renderBlocks(doc.intro)));
    }

    const toc = w.U.el('ol');
    doc.sections.forEach(function (sec, idx) {
      const anchor = 'sec-' + (idx + 1);
      const h = w.U.el('h2', { id: anchor + '-title' });
      if (sec.n) h.appendChild(w.U.el('span', { class: 'legal-section__n', text: sec.n + '.' }));
      h.appendChild(document.createTextNode(sec.title));

      const node = w.U.el('section', {
        class: 'legal-section' + (sec.tone === 'warning' ? ' legal-section--warning' : ''),
        id: anchor,
      }, [h].concat(renderBlocks(sec.blocks)));

      body.appendChild(node);
      toc.appendChild(w.U.el('li', {}, w.U.el('a', { href: '#' + anchor }, (sec.n ? sec.n + '. ' : '') + sec.title)));
    });

    const note = w.U.el('p', { class: 'legal-foot-note' });
    note.innerHTML = w.fillPlaceholders(
      U.t('This page is part of the Lunavia policy set. See also ') +
      ORDER.filter((o) => o.id !== key).map((o) => '<a href="' + o.href + '">' + o.label + '</a>').join(', ') +
      U.t('. Questions: {support_email}.')
    );
    body.appendChild(note);

    const aside = w.U.el('aside', { class: 'legal-toc' }, [
      w.U.el('div', { class: 'legal-toc__title', text: U.t('On this page') }),
      toc,
    ]);

    root.appendChild(w.U.el('div', { class: 'container' }, [
      w.U.el('div', { class: 'legal-layout' }, [aside, body]),
    ]));

    /* 目录锚点平滑滚动（补偿固定页头） */
    w.U.$$('.legal-toc a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        const t = document.querySelector(a.getAttribute('href'));
        if (!t) return;
        e.preventDefault();
        t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', a.getAttribute('href'));
      });
    });
  });

  function contactCard() {
    const email = CFG.legal.support_email;
    const card = w.U.el('div', { class: 'contact-card' }, [
      w.U.el('div', { class: 'contact-card__label', text: U.t('Support') }),
      w.U.el('div', { class: 'contact-card__email', text: email }),
      w.U.el('div', { class: 'contact-card__actions' }, [
        w.U.el('a', { class: 'btn btn--primary', href: 'mailto:' + email }, U.t('Email support')),
        w.U.el('button', {
          class: 'btn btn--secondary', type: 'button',
          onclick: async function () {
            const ok = await w.U.copy(email);
            ok ? w.Toast.success(U.t('Email address copied.')) : w.Toast.error(U.t('Could not copy. Please copy it manually.'));
          },
        }, U.t('Copy address')),
      ]),
    ]);
    return card;
  }
})(window);
