// Page de vente : prix, liens vers l'essai, vidéos, barre collante, formulaire de paiement Chariow.
(function () {
  var cfg = window.MA_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var track = window.maTrack || function () {};
  var visit = window.maVisit || { id: '', ref: '', step: function () {}, leftForDemo: function () {} };
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Le franc CFA est arrimé à l'euro : Meta reçoit la valeur en euros (même calcul que le serveur).
  // Prix de lancement : une vraie date de fin, la même pour tout le monde. Passée, la page affiche le nouveau prix.
  var launch = cfg.launch && cfg.launch.endsAt ? cfg.launch : null;
  var launchEnd = launch ? new Date(launch.endsAt).getTime() : 0;
  var inLaunch = !!launch && Date.now() < launchEnd;
  var price = launch && !inLaunch ? launch.priceAfter : cfg.price;
  // Test des prix (tiré dans <head>) : remplace le prix, sauf pendant une offre datée
  var px = !inLaunch && window.maPx ? window.maPx : 0;
  if (px) price = px;
  var oldPrice = inLaunch ? (cfg.oldPrice || launch.priceAfter) : (launch ? 0 : cfg.oldPrice);

  window.maPrice = price;
  var EUR = Math.round((price / 655.957) * 100) / 100;
  var sep = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
  var fcfa = function (n) { return sep(n) + ' F CFA'; };

  $$('[data-price]').forEach(function (el) { el.textContent = fcfa(price); });
  $$('[data-price-short]').forEach(function (el) { el.textContent = sep(price) + ' F'; });
  $$('[data-old-price]').forEach(function (el) { if (oldPrice) el.textContent = fcfa(oldPrice); else el.remove(); });

  if (inLaunch) {
    var dateTxt;
    try { dateTxt = new Date(launchEnd).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Lagos' }); }
    catch (e) { dateTxt = new Date(launchEnd).toLocaleDateString('fr-FR'); }
    $$('[data-launch-date]').forEach(function (el) { el.textContent = dateTxt; });
    $$('[data-launch-after]').forEach(function (el) { el.textContent = sep(launch.priceAfter) + ' F'; });
    $$('[data-launch], [data-launch-bar]').forEach(function (el) { el.hidden = false; });
    var bar = $('[data-launch-bar]');
    var boxes = $('[data-countdown-boxes]');
    if (boxes) boxes.setAttribute('aria-label', 'L’offre du jour se termine ce soir à minuit');
    var cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var note = $('[data-sticky-note]');
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    var tick = function () {
      var left = launchEnd - Date.now();
      if (left <= 0) { location.reload(); return; } // l'échéance tombe pendant la visite : la page passe au nouveau prix
      var t = Math.floor(left / 1000);
      var d = Math.floor(t / 86400), h = Math.floor(t / 3600) % 24, m = Math.floor(t / 60) % 60, s = t % 60;
      var txt = (d ? d + ' j ' : '') + pad(h) + ' h ' + pad(m) + ' min ' + pad(s) + ' s';
      $$('[data-countdown]').forEach(function (el) { el.textContent = txt; });
      if (cd.d) { cd.d.textContent = pad(d); cd.h.textContent = pad(h); cd.m.textContent = pad(m); cd.s.textContent = pad(s); }
      if (note) note.textContent = d ? 'Offre du jour · encore ' + d + ' j' : 'Offre du jour · fin ce soir';
      if (bar) bar.classList.toggle('is-last', left < 86400000); // dernières 24 h : la barre passe au rouge
      setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    tick();
  }

  // ---------------------------------------------------------------- liens
  // v : le même visiteur dans l'appli d'essai, puis à son retour sur cette page
  var appLink = cfg.appUrl + (cfg.appUrl.indexOf('?') >= 0 ? '&' : '?') + 'utm_source=landing' + (visit.id ? '&v=' + visit.id : '');
  // data-app="fruit-factory" : le jeu s'ouvre PAR-DESSUS la page (l'appli dans un cadre, ?embed=1),
  // sur l'écran de ce jeu. Le lien garde sa vraie adresse (nouvel onglet, ou secours si le cadre ne s'ouvre pas).
  var player = makePlayer();
  $$('[data-app]').forEach(function (a) {
    var jeu = a.getAttribute('data-app');
    a.href = appLink + (jeu ? '&jeu=' + encodeURIComponent(jeu) : '');
    a.addEventListener('click', function (ev) {
      track('EssaiDemo', { jeu: a.getAttribute('data-track') });
      visit.step('demo', { jeu: jeu });
      if (!player || ev.ctrlKey || ev.metaKey || ev.shiftKey) { visit.leftForDemo(); return; }
      ev.preventDefault();
      var card = a.closest('article');
      var h = card && $('h3', card);
      player.open(jeu, h ? h.textContent.trim() : 'Math Adventure', a);
    });
  });

  /**
   * Fenêtre de jeu. Le cadre est créé au premier « Essayer ce jeu » puis GARDÉ : fermer = pause (l'appli coupe le son
   * et met le jeu en pause), rouvrir le même jeu = on reprend exactement là ; un autre jeu = message à l'appli,
   * sans rechargement. Le retour du téléphone ferme la fenêtre (une entrée d'historique par ouverture).
   */
  function makePlayer() {
    var root = $('#player');
    if (!root || !cfg.appUrl) return null;
    var stage = $('#player-stage'), loading = $('#player-loading'), slow = $('#player-slow');
    var appOrigin = '';
    try { appOrigin = new URL(cfg.appUrl).origin; } catch (e) { return null; }
    var frame = null, ready = false, loaded = false, isOpen = false;
    var current = '', shownJeu = '', opener = null, afterClose = null, slowTimer = 0, closeTimer = 0;

    function post(msg) { if (frame && ready) frame.contentWindow.postMessage(msg, appOrigin); }
    function inert(on) {
      $$('body > *').forEach(function (el) { if (el !== root && el.tagName !== 'SCRIPT') el.inert = on; });
    }
    function doneLoading() {
      clearTimeout(slowTimer);
      loading.hidden = true;
    }

    function create(jeu) {
      frame = document.createElement('iframe');
      frame.title = 'Jeu d’essai Math Adventure';
      frame.allow = 'autoplay; fullscreen';
      // src AVANT l'insertion : pas d'entrée d'historique en plus
      frame.src = appLink + '&embed=1&jeu=' + encodeURIComponent(jeu);
      frame.addEventListener('load', function () {
        loaded = true;
        // ancienne version de l'appli (pas de « prête ») : on montre le jeu quand même
        setTimeout(function () { if (!ready) doneLoading(); }, 1500);
      });
      shownJeu = jeu;
      loading.hidden = false;
      slow.hidden = true;
      $('#player-out').href = appLink + '&jeu=' + encodeURIComponent(jeu);
      slowTimer = setTimeout(function () { slow.hidden = false; }, 15000);
      stage.appendChild(frame);
    }

    window.addEventListener('message', function (e) {
      if (!frame || e.source !== frame.contentWindow || e.origin !== appOrigin) return;
      var d = e.data || {};
      if (d.type === 'ma:ready') {
        ready = true;
        doneLoading();
        if (current && current !== shownJeu) { shownJeu = current; post({ type: 'ma:open', jeu: current }); }
        if (!isOpen) post({ type: 'ma:hidden' });
        else frame.focus();
      } else if (d.type === 'ma:buy') {
        // « Acheter » dans le jeu : la fenêtre se ferme sur l'offre
        visit.step('cta', { id: 'jeu-acheter', from: String(d.from || '') });
        afterClose = function () {
          var offerEl = $('#offre');
          if (!offerEl) return;
          offerEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
          offerEl.setAttribute('tabindex', '-1');
          offerEl.focus({ preventScroll: true });
        };
        close();
      } else if (d.type === 'ma:play') {
        track('EssaiPartie', { jeu: String(d.jeu || '') });
      }
    });

    function open(jeu, name, from) {
      opener = from;
      current = jeu;
      $('#player-title').textContent = name;
      if (!frame) create(jeu);
      else if (jeu !== shownJeu) {
        if (ready) { shownJeu = jeu; post({ type: 'ma:open', jeu: jeu }); }
        else if (loaded) { shownJeu = jeu; frame.src = appLink + '&embed=1&jeu=' + encodeURIComponent(jeu); }
        // sinon : encore en chargement, « prête » ouvrira le bon jeu
      } else post({ type: 'ma:shown' }); // même jeu : on reprend la partie
      if (isOpen) return;
      isOpen = true;
      clearTimeout(closeTimer);
      root.classList.remove('is-closing');
      root.hidden = false;
      void root.offsetWidth; // l'état de départ est posé avant l'animation d'entrée
      root.classList.add('is-on');
      document.documentElement.classList.add('player-open');
      inert(true);
      try { history.pushState({ maPlayer: 1 }, ''); } catch (e) {}
      // le focus va au jeu : clavier et lecteurs d'écran y entrent directement (la croix reste au Tab arrière)
      setTimeout(function () { (ready ? frame : $('[data-player-close]', root)).focus(); }, 50);
    }

    function hide() {
      if (!isOpen) return;
      isOpen = false;
      post({ type: 'ma:hidden' });
      root.classList.add('is-closing');
      root.classList.remove('is-on');
      document.documentElement.classList.remove('player-open');
      inert(false);
      closeTimer = setTimeout(function () { root.hidden = true; root.classList.remove('is-closing'); }, reduced ? 130 : 190);
      var cb = afterClose;
      afterClose = null;
      // après le retour d'historique : le navigateur y restaure la position de défilement, qui écraserait la nôtre
      if (cb) setTimeout(cb, 60);
      else if (opener) opener.focus({ preventScroll: true });
    }

    // Croix / Échap / clic sur le fond : on consomme l'entrée d'historique, popstate referme
    function close() {
      if (!isOpen) return;
      if (history.state && history.state.maPlayer) history.back();
      else hide();
    }
    window.addEventListener('popstate', function () { if (isOpen) hide(); });
    $('[data-player-close]', root).addEventListener('click', close);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) close(); });

    return { open: open };
  }
  $$('[data-track]').forEach(function (a) {
    if (a.hasAttribute('data-app')) return;
    a.addEventListener('click', function () { visit.step('cta', { id: a.getAttribute('data-track') }); });
  });
  // « Plus tard » : le parent nous écrit lui-même sur WhatsApp (il garde le lien, on peut le relancer)
  $$('[data-later]').forEach(function (a) {
    a.href = 'https://wa.me/' + cfg.whatsapp + '?text=' + encodeURIComponent('Bonjour ! Je n’ai pas le temps maintenant. Pouvez-vous m’envoyer le lien de Math Adventure pour plus tard ? (réf. ' + visit.ref + ')');
    a.addEventListener('click', function () { visit.step('later'); track('Lead', { content_name: 'plus-tard' }); });
  });
  $$('[data-whatsapp]').forEach(function (a) {
    a.href = 'https://wa.me/' + cfg.whatsapp + '?text=' + encodeURIComponent('Bonjour, j’ai une question sur Math Adventure.');
    a.addEventListener('click', function () { track('Contact'); visit.step('wa'); });
  });
  track('ViewContent', { content_ids: ['math-adventure'], content_type: 'product', value: EUR, currency: 'EUR', message: document.documentElement.getAttribute('data-h') || '', prix: px || price });

  // ---------------------------------------------------------------- vidéos : jouent seulement quand elles sont visibles
  var videos = $$('video');
  if (reduced) videos.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
  else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (v.preload === 'none') v.preload = 'auto';
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else v.pause();
      });
    }, { rootMargin: '120px 0px', threshold: 0.2 });
    videos.forEach(function (v) { io.observe(v); });
  }

  // Le prix a été vu : l'offre est restée au moins un instant à l'écran
  var offerEl = $('#offre');
  if (offerEl && 'IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      seen.disconnect();
      visit.step('offer');
    }, { threshold: 0.3 });
    seen.observe(offerEl);
  }

  // ---------------------------------------------------------------- barre d'achat collante (mobile)
  var sticky = $('#sticky');
  var hero = $('.hero');
  var offer = $('#offre');
  if (sticky && 'IntersectionObserver' in window) {
    var heroVisible = true, offerVisible = false;
    var update = function () {
      var show = !heroVisible && !offerVisible;
      sticky.classList.toggle('is-on', show);
      sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
      $('a', sticky).tabIndex = show ? 0 : -1;
    };
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; update(); }).observe(hero);
    new IntersectionObserver(function (e) { offerVisible = e[0].isIntersecting; update(); }, { threshold: 0.05 }).observe(offer);
  }

  // ---------------------------------------------------------------- formulaire de paiement
  var COUNTRIES = [
    ['BJ', 'Bénin', '229'], ['CI', 'Côte d’Ivoire', '225'], ['SN', 'Sénégal', '221'], ['TG', 'Togo', '228'],
    ['BF', 'Burkina Faso', '226'], ['ML', 'Mali', '223'], ['NE', 'Niger', '227'], ['CM', 'Cameroun', '237'],
    ['GA', 'Gabon', '241'], ['CG', 'Congo', '242'], ['CD', 'RD Congo', '243'], ['GN', 'Guinée', '224'],
    ['TD', 'Tchad', '235'], ['MG', 'Madagascar', '261'], ['FR', 'France', '33'], ['BE', 'Belgique', '32'], ['CA', 'Canada', '1'],
  ];
  var form = $('#checkout');
  if (!form) return;
  var sel = $('#f-country');
  // Pays du numéro : ?c=bf dans le lien de la pub, sinon le fuseau horaire du téléphone, sinon le pays par défaut
  var TZ = {
    'Africa/Ouagadougou': 'BF', 'Africa/Porto-Novo': 'BJ', 'Africa/Abidjan': 'CI', 'Africa/Dakar': 'SN', 'Africa/Lome': 'TG',
    'Africa/Bamako': 'ML', 'Africa/Niamey': 'NE', 'Africa/Douala': 'CM', 'Africa/Libreville': 'GA', 'Africa/Brazzaville': 'CG',
    'Africa/Kinshasa': 'CD', 'Africa/Lubumbashi': 'CD', 'Africa/Conakry': 'GN', 'Africa/Ndjamena': 'TD', 'Indian/Antananarivo': 'MG',
    'Europe/Paris': 'FR', 'Europe/Brussels': 'BE',
  };
  var known = function (c) { return COUNTRIES.some(function (x) { return x[0] === c; }) ? c : ''; };
  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var country = known((new URLSearchParams(location.search).get('c') || '').toUpperCase()) || known(TZ[tz] || '') || cfg.defaultCountry;
  COUNTRIES.forEach(function (c) {
    var o = document.createElement('option');
    o.value = c[0];
    o.textContent = c[1] + ' +' + c[2];
    if (c[0] === country) o.selected = true;
    sel.appendChild(o);
  });

  var started = false;
  form.addEventListener('focusin', function () {
    if (started) return;
    started = true;
    visit.step('form');
    track('InitiateCheckout', { value: EUR, currency: 'EUR', num_items: 1, content_ids: ['math-adventure'] });
  });

  var fields = ['first_name', 'phone', 'country_code', 'email', 'discount_code'];
  function setErrors(errs) {
    var first = null;
    fields.forEach(function (k) {
      var p = $('#e-' + k);
      var input = form.elements[k];
      var msg = errs && errs[k];
      if (p) { p.hidden = !msg; p.textContent = msg || ''; }
      if (input) {
        if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', 'e-' + k); if (!first) first = input; }
        else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
      }
    });
    if (first) first.focus();
    if (errs && errs.discount_code) $('.promo').open = true;
  }
  function formError(msg) {
    var p = $('#form-err');
    p.hidden = !msg;
    p.textContent = msg || '';
  }
  function validate(d) {
    var e = {};
    if (!d.first_name) e.first_name = 'Écrivez votre nom.';
    if (d.phone.replace(/\D/g, '').length < 6) e.phone = 'Ce numéro est trop court.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) e.email = 'Cette adresse e-mail ne semble pas complète (exemple : nom@gmail.com).';
    return e;
  }

  var btn = $('#pay');
  var btnLabel = btn.innerHTML;
  function busy(on) {
    btn.disabled = on;
    btn.setAttribute('aria-busy', on ? 'true' : 'false');
    btn.innerHTML = on ? 'Ouverture du paiement…' : btnLabel;
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    formError('');
    var d = {};
    fields.forEach(function (k) { d[k] = (form.elements[k].value || '').trim(); });
    var errs = validate(d);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    busy(true);
    // Un seul champ « Nom » : le serveur (et Chariow) attend prénom + nom, on duplique.
    var body = Object.assign({}, d, {
      last_name: d.first_name,
      src: 'landing',
      v: visit.id,
      fbp: window.maCookie ? window.maCookie('_fbp') : '',
      fbc: window.maCookie ? window.maCookie('_fbc') : '',
      url: location.href.split('#')[0],
    });
    // Offre du jour : le code Chariow de launch.code part tout seul (le prix reste 4 900 F dans Chariow).
    // Un code tapé par le parent passe avant.
    if (!body.discount_code && inLaunch && launch.code) body.discount_code = launch.code;
    if (!body.discount_code) delete body.discount_code;
    // Test des prix : le serveur ajoute le code Chariow du prix affiché (un code tapé par le parent passe avant)
    if (px) body.px = px;

    fetch(cfg.serverUrl + '/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (res) {
        if (!res.ok) {
          busy(false);
          if (res.errors) {
            if (res.errors.last_name && !res.errors.first_name) res.errors.first_name = res.errors.last_name;
            setErrors(res.errors);
          }
          else formError(res.message || 'Le paiement ne s’ouvre pas. Réessayez dans une minute, ou écrivez-nous sur WhatsApp.');
          return;
        }
        try { localStorage.setItem('ma-sale', JSON.stringify({ id: res.sale_id, t: Date.now() })); } catch (e) {}
        track('AddPaymentInfo', { value: EUR, currency: 'EUR' });
        if (res.step === 'payment' && res.checkout_url) location.href = res.checkout_url;
        else location.href = 'merci.html?sale=' + encodeURIComponent(res.sale_id || '');
      })
      .catch(function () {
        busy(false);
        formError('Pas de connexion. Vérifiez internet et réessayez.');
      });
  });

  // Avis de parents : captures WhatsApp (section masquée tant qu'il n'y en a pas)
  (function () {
    var list = cfg.avis || [];
    var sec = document.querySelector('[data-avis]');
    var ul = document.querySelector('[data-avis-list]');
    if (!sec || !ul || !list.length) return;
    list.forEach(function (a) {
      var li = document.createElement('li');
      li.className = 'avis__item';
      var img = document.createElement('img');
      img.src = a.img; img.width = a.w; img.height = a.h; img.alt = a.alt; img.loading = 'lazy'; img.decoding = 'async';
      li.appendChild(img);
      if (a.who) { var p = document.createElement('p'); p.className = 'avis__who'; p.textContent = a.who; li.appendChild(p); }
      ul.appendChild(li);
    });
    sec.hidden = false;
  })();

  // Retour arrière depuis la page de paiement : le bouton redevient actif
  window.addEventListener('pageshow', function (e) { if (e.persisted) busy(false); });
})();
