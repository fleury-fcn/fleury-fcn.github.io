// Portfolio — Fleury Niyokwizera
// Navigation, thème, langue, contact, filtre des projets, barre de synchronisation.

(function(){
  'use strict';

  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dicts = {};

  /* ---------------------------------------------------------------
     En-tête : état au scroll, menu mobile, lien actif
     --------------------------------------------------------------- */
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const menuBtn = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu');
  const closeMenu = () => { menu.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); };
  menuBtn.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  menu.querySelectorAll('.menu-links a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if(e.key === 'Escape') closeMenu(); });

  const navLinks = [...document.querySelectorAll('.menu-links a')];
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(!entry.isIntersecting) return;
      navLinks.forEach(a => {
        const on = a.getAttribute('href') === '#' + entry.target.id;
        a.classList.toggle('is-active', on);
        on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main > section[id]').forEach(s => spy.observe(s));

  /* ---------------------------------------------------------------
     Thème : clair par défaut, sombre au choix (mémorisé)
     --------------------------------------------------------------- */
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme){
    if(theme === 'dark') root.dataset.theme = 'dark'; else delete root.dataset.theme;
    themeMeta.setAttribute('content', theme === 'dark' ? '#17382F' : '#C9D5CA');
    document.dispatchEvent(new CustomEvent('themechange'));
  }
  applyTheme(root.dataset.theme);
  document.querySelector('.theme-btn').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try{ localStorage.setItem('fn-theme', next); }catch(e){}
  });

  /* ---------------------------------------------------------------
     Langue : pages statiques /  et /en/, bascule instantanée en JS
     --------------------------------------------------------------- */
  const pageLang = root.lang === 'en' ? 'en' : 'fr';
  let currentLang = pageLang;
  const pathFor = lang => lang === 'en' ? '/en/' : '/';

  async function getDict(lang){
    if(!dicts[lang]){
      const res = await fetch(`/assets/i18n/${lang}.json`);
      if(!res.ok) throw new Error('i18n ' + res.status);
      dicts[lang] = await res.json();
    }
    return dicts[lang];
  }

  function applyDict(dict){
    root.lang = dict['meta.lang'];
    document.title = dict['meta.title'];
    // Le document et le contenu des <template> (échanges du hero)
    const scopes = [document, ...[...document.querySelectorAll('template')].map(t => t.content)];
    scopes.forEach(scope => scope.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if(!(key in dict)) return;
      if(key.endsWith('.html')) el.innerHTML = dict[key]; else el.textContent = dict[key];
    }));
    document.querySelectorAll('[data-i18n-attr]').forEach(el => {
      el.dataset.i18nAttr.split(';').forEach(pair => {
        const [name, key] = pair.split('=');
        if(key in dict) el.setAttribute(name, dict[key]);
      });
    });
  }

  async function setLang(lang, { push = true } = {}){
    if(lang === currentLang) return;
    try{
      const dict = await getDict(lang);
      const swap = () => applyDict(dict);
      if(document.startViewTransition && !reducedMotion) await document.startViewTransition(swap).updateCallbackDone;
      else swap();
      currentLang = lang;
      if(push) history.pushState({ lang }, '', pathFor(lang) + location.hash);
      document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
    }catch(e){
      location.href = pathFor(lang); // repli : navigation classique
    }
  }

  document.querySelectorAll('.lang a').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const lang = a.dataset.lang;
      try{ localStorage.setItem('fn-lang', lang); }catch(err){}
      setLang(lang);
    });
  });
  window.addEventListener('popstate', () => setLang(location.pathname.startsWith('/en') ? 'en' : 'fr', { push: false }));

  // Langue initiale : préférence mémorisée, sinon langue du navigateur (page d'accueil FR seulement)
  (function initLang(){
    const isBot = /bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent) || navigator.webdriver;
    if(isBot) return;
    let saved = null;
    try{ saved = localStorage.getItem('fn-lang'); }catch(e){}
    if(pageLang === 'fr' && !location.search.includes('lang=fr')){
      const browserEn = (navigator.languages || [navigator.language]).some((l, i) => i === 0 && /^en\b/i.test(l));
      const target = saved || (browserEn ? 'en' : null);
      if(target === 'en'){
        getDict('en').then(dict => {
          applyDict(dict); currentLang = 'en';
          history.replaceState({ lang: 'en' }, '', '/en/' + location.hash);
          document.dispatchEvent(new CustomEvent('langchange', { detail: 'en' }));
        }).catch(() => {});
      }
    }
    // Précharge l'autre langue quand le navigateur est inactif
    const other = pageLang === 'en' ? 'fr' : 'en';
    idle(() => getDict(other).catch(() => {}), 2500);
  })();
  const t = key => (dicts[currentLang] || {})[key];

  /* ---------------------------------------------------------------
     Contact : copier l'email
     --------------------------------------------------------------- */
  const copyBtn = document.querySelector('.copy-btn');
  const copyStatus = document.querySelector('.copy-status');
  copyBtn.addEventListener('click', async () => {
    const dict = await getDict(currentLang).catch(() => ({}));
    let ok = false;
    try{ await navigator.clipboard.writeText(copyBtn.dataset.email); ok = true; }catch(e){}
    copyStatus.textContent = (ok ? dict['contact.copied'] : dict['contact.copyFail']) || copyBtn.dataset.email;
    copyBtn.classList.toggle('is-done', ok);
    clearTimeout(copyBtn._timer);
    copyBtn._timer = setTimeout(() => { copyStatus.textContent = ''; copyBtn.classList.remove('is-done'); }, 4000);
  });

  /* ---------------------------------------------------------------
     Projets : filtre par domaine (transition native si disponible)
     --------------------------------------------------------------- */
  const items = [...document.querySelectorAll('[data-k]')];
  const others = document.querySelector('.others');
  document.querySelectorAll('.filter button').forEach((btn, _, all) => btn.addEventListener('click', () => {
    const f = btn.dataset.f;
    const apply = () => {
      all.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      items.forEach(el => { el.hidden = f !== 'all' && !el.dataset.k.split(' ').includes(f); });
      others.hidden = !others.querySelector('[data-k]:not([hidden])');
    };
    if(document.startViewTransition && !reducedMotion) document.startViewTransition(apply); else apply();
  }));

  /* ---------------------------------------------------------------
     Barre 9 h → 55 min : le compteur suit la barre, une seule fois
     --------------------------------------------------------------- */
  (function syncBar(){
    const v = document.querySelector('.sync-v');
    if(!v || reducedMotion) return;
    const final = v.textContent, t0 = performance.now() + 500, dur = 1800;
    root.classList.add('run-sync');
    const frame = now => {
      const t = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - t, 3);
      const min = Math.round(540 - 485 * e);
      if(t < 1){
        v.textContent = min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}` : `${min} min`;
        requestAnimationFrame(frame);
      } else v.textContent = final;
      document.querySelector('.fill').style.transform = `scaleX(${min / 540})`;
    };
    requestAnimationFrame(frame);
  })();

  window.FN = { t, getDict, getLang: () => currentLang };
})();
