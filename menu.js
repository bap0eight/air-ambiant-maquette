// Accueil : la photo suit le menu. Partout : prix, horaires du moment, rubriques, galerie.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], NB = '\u00a0';
  const LG = document.documentElement.lang, R = document.documentElement.dataset.r || '';
  const M = {
    fr: { ferie: 'Jour férié, appelez avant de venir', ouvert: h => 'Ouvert jusqu’à ' + h + 'h', ferme: (i, k, h, l) => 'Fermé, ouvre ' + (l ? l : i === 0 ? 'aujourd’hui' : i === 1 ? 'demain' : ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][k]) + ' à ' + h + 'h', des: 'à partir de ', forf: 'Forfait à partir de ', prix: v => v + NB + '€', appl: m => 'Par application, ' + m, comptez: m => 'Comptez ' + m, selon: 'Durée selon vos cheveux', pla: n => 'Planity s’ouvre avec «' + NB + n + NB + '» déjà choisi.', tel: 'Le rendez-vous se prend par téléphone, le temps de parler de vos cheveux.', res: 'Réserver', app: 'Appeler', loupe: ['Photo en grand', 'Photo précédente', 'Photo suivante', 'Fermer'], offre: ['Ce site existe en français.', 'Lire en français', 'Non merci'] },
    en: { ferie: 'Public holiday, call before you come', ouvert: h => 'Open until ' + heure(h), ferme: (i, k, h, l) => 'Closed, opens ' + (l ? 'on ' + l : i === 0 ? 'today' : i === 1 ? 'tomorrow' : 'on ' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][k]) + ' at ' + heure(h), des: 'from ', forf: 'Package from ', prix: v => '€' + v, appl: m => 'Per application, ' + m, comptez: m => 'Allow ' + m, selon: 'Time depends on your hair', pla: n => 'Planity opens in French, with “' + n + '” already chosen.', tel: 'Booked by phone, so we can talk about your hair first.', res: 'Book', app: 'Call', loupe: ['Enlarged photo', 'Previous photo', 'Next photo', 'Close'], offre: ['This site is also in English.', 'Read in English', 'No, thanks'] },
    es: { ferie: 'Día festivo, llame antes de venir', ouvert: h => 'Abierto hasta las ' + h + ':00', ferme: (i, k, h, l) => 'Cerrado, abre ' + (l ? 'el ' + l.replace(',', '') : i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'el ' + ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][k]) + ' a las ' + h + ':00', des: 'desde ', forf: 'Pack desde ', prix: v => v + NB + '€', appl: m => 'Por aplicación, ' + m, comptez: m => 'Calcule ' + m, selon: 'La duración depende de su cabello', pla: n => 'Planity se abre en francés, con «' + n + '» ya elegido.', tel: 'La cita se pide por teléfono, para hablar antes de su cabello.', res: 'Reservar', app: 'Llamar', loupe: ['Foto ampliada', 'Foto anterior', 'Foto siguiente', 'Cerrar'], offre: ['Este sitio también está en español.', 'Leer en español', 'No, gracias'] },
  }, L = M[LG] || M.fr;
  function heure(h) { return (h > 12 ? h - 12 : h) + (h < 12 ? 'am' : 'pm'); }

  // 0. Langue : le site propose celle du téléphone ou de l'ordinateur, puis retient le choix
  const retient = l => { try { localStorage.setItem('langue', l); } catch {} };
  $$('[data-langue]').forEach(a => ['click', 'auxclick'].forEach(ev => a.addEventListener(ev, () => { retient(a.dataset.langue); a.hash = location.hash; })));
  {
    let dit; try { dit = localStorage.getItem('langue'); } catch {}
    const essai = new URLSearchParams(location.search).get('l'); // ?l=es : simuler un téléphone espagnol
    const lues = (essai ? [essai] : navigator.languages || [navigator.language]).map(x => x.slice(0, 2).toLowerCase());
    const veut = lues.find(x => M[x]) || 'en'; // ni français, ni anglais, ni espagnol : on propose l'anglais
    if (veut !== LG && (essai || !dit)) {
      const b = document.createElement('div'), p = document.createElement('p'), oui = document.createElement('a'), non = document.createElement('button');
      b.className = 'offre'; b.lang = veut; [p.textContent, oui.textContent, non.textContent] = M[veut].offre; non.type = 'button';
      oui.href = $('.fin [data-langue="' + veut + '"]').getAttribute('href') + location.hash;
      oui.onclick = () => retient(veut); non.onclick = () => { retient(LG); b.remove(); };
      b.append(p, oui, non); $('.saut').after(b);
    }
  }
  const barre = $('.barre'), ouv = $('.ouv'), vue = $('.vue');

  // La nouvelle photo apparaît par-dessus l'ancienne, qui reste entière dessous jusqu'à la fin : ni fond vide, ni saut, même en allant vite
  const fondu = (boite, im, ms) => { boite.append(im); const fini = () => { while (im.previousElementSibling) im.previousElementSibling.remove(); }; if (!boite.offsetWidth || boite.children.length < 2 || matchMedia('(prefers-reduced-motion:reduce)').matches) return fini(); const an = im.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease' }); an.finished.then(fini, () => {}); setTimeout(() => an.finish(), ms + 250); };
  const copie = i => { const c = i.cloneNode(); c.decoding = 'sync'; c.removeAttribute('fetchpriority'); return c; };

  // 1. Photo de l'accueil
  if (vue) {
    const imgs = $$('img', vue), par = Object.fromEntries(imgs.map(i => [i.dataset.nom, i]));
    const charge = i => { if (i && i.dataset.src) { i.src = i.dataset.src; delete i.dataset.src; } };
    const montre = async n => { const i = par[n]; if (!i) return; charge(i); vue.dataset.veut = n; try { await i.decode(); } catch {} if (vue.dataset.veut !== n || $('.montre', vue).dataset.nom === n && vue.lastElementChild.dataset.nom === n) return; const c = copie(i); c.className = 'montre'; fondu(vue, c, 600); };
    const large = matchMedia('(min-width:64rem)');
    let t;
    $$('[data-photo]', ouv).forEach(a => {
      const agit = () => { if (!large.matches) return; const li = a.closest('.grand > li'); $$('.grand > li', ouv).forEach(x => x.classList.toggle('actif', x === li)); montre(a.dataset.photo); };
      a.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; clearTimeout(t); t = setTimeout(agit, 110); });
      a.addEventListener('pointerleave', () => clearTimeout(t));
      a.addEventListener('focus', agit);
    });
    if (large.matches) addEventListener('load', () => setTimeout(() => imgs.forEach(charge), 600));
    new IntersectionObserver(([e]) => barre.classList.toggle('vue-oui', !e.isIntersecting), { rootMargin: '-140px 0px 0px 0px' }).observe(ouv);
  }

  // 2. Menus de la barre : Échap referme
  addEventListener('keydown', e => { if (e.key === 'Escape') barre.classList.add('ferme-tiroir'); });
  $$('.barre nav > ul > li').forEach(li => ['pointerenter', 'focusin'].forEach(ev => li.addEventListener(ev, () => barre.classList.remove('ferme-tiroir'))));
  $$('.tiroir a').forEach(a => a.addEventListener('click', () => { barre.classList.add('ferme-tiroir'); a.blur(); }));

  // 3. Menu du téléphone
  const volet = $('.volet');
  $('.barre .ouvre').addEventListener('click', () => volet.showModal());
  volet.addEventListener('click', e => { if (e.target.closest('a, .ferme')) volet.close(); });

  // Accueil du téléphone : la barre du bas attend que les deux boutons du haut soient passés
  { const a = $('.ouv .actions'), b = $('.pouce'); if (a) new IntersectionObserver(([e]) => b.classList.toggle('attend', e.isIntersecting || e.boundingClientRect.top > 0), { rootMargin: '-56px 0px 0px 0px' }).observe(a); }

  // Écrire au salon : objet déjà rempli. Au téléphone la messagerie s'ouvre ; sur ordinateur, on propose Gmail, la messagerie ou l'adresse à copier
  {
    const X = { fr: { photo: ['Envoyer une photo', 'Joignez une photo de vos cheveux et, si vous en avez une, une photo de ce qui vous plaît.', 'Photo de mes cheveux'], question: ['Écrire au salon', 'Dites-nous ce que vous cherchez, nous vous répondons par mail.', 'Question'], b: ['Ouvrir Gmail', 'Autre messagerie', 'Copier l’adresse', 'Adresse copiée', 'Fermer'] },
      en: { photo: ['Send a photo', 'Attach a photo of your hair and, if you have one, a photo of what you like.', 'Photo of my hair'], question: ['Email the salon', 'Tell us what you are looking for and we will reply by email.', 'Question'], b: ['Open Gmail', 'Other email app', 'Copy the address', 'Address copied', 'Close'] },
      es: { photo: ['Enviar una foto', 'Adjunte una foto de su cabello y, si la tiene, una foto de lo que le gusta.', 'Foto de mi cabello'], question: ['Escribir al salón', 'Díganos qué busca y le respondemos por correo.', 'Pregunta'], b: ['Abrir Gmail', 'Otro correo', 'Copiar la dirección', 'Dirección copiada', 'Cerrar'] } }, x = X[LG] || X.fr;
    let d;
    $$('[data-ecrire]').forEach(a => { const [titre, texte, objet] = x[a.dataset.ecrire], adr = a.getAttribute('href').slice(7), su = encodeURIComponent(objet + ', ' + 'Air Ambiant'); a.href = 'mailto:' + adr + '?subject=' + su;
      a.addEventListener('click', e => { if (matchMedia('(hover:none)').matches) return; e.preventDefault();
        if (!d) { d = document.createElement('dialog'); d.className = 'courrier'; document.body.append(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('.ferme')) d.close(); }); }
        const f = (t, txt, o) => Object.assign(document.createElement(t), { textContent: txt }, o), act = f('div', '', { className: 'actions' }), g = f('a', '', { className: 'bouton', href: 'https://mail.google.com/mail/?view=cm&fs=1&to=' + adr + '&su=' + su, target: '_blank', rel: 'noopener' }); g.append(f('span', x.b[0]));
        const c = f('button', x.b[2], { type: 'button', className: 'lien' }); c.onclick = () => navigator.clipboard.writeText(adr).then(() => { c.textContent = x.b[3]; }, () => { getSelection().selectAllChildren($('.adresse', d)); });
        act.append(g, f('a', x.b[1], { className: 'lien', href: a.href }), c); d.setAttribute('aria-label', titre);
        d.replaceChildren(f('button', x.b[4], { type: 'button', className: 'ferme lien' }), f('h2', titre), f('p', texte), f('p', adr, { className: 'adresse' }), act); d.showModal(); }); });
  }

  // 4. Ouvert ou fermé, à l'heure de Paris
  const H = { 2: [10, 19], 3: [10, 19], 4: [11, 21], 5: [10, 20], 6: [10, 19] };
  const paques = a => { const b = a % 19, c = a / 100 | 0, d = a % 100, e = (19 * b + c - (c >> 2) - ((c - (c + 8) / 25 | 0) + 1) / 3 | 0) + 15, h = e % 30, l = (32 + 2 * (c % 4) + 2 * (d >> 2) - h - d % 4) % 7, m = (b + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return Date.UTC(a, (n / 31 | 0) - 1, n % 31 + 1); };
  const ferie = d => { const a = d.getUTCFullYear(), md = d.toISOString().slice(5, 10), p = Math.round((d - paques(a)) / 864e5); return ['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].includes(md) || [1, 39, 50].includes(p); };
  // Congés du salon : premier et dernier jour fermés. Ajouter une ligne pour les prochains.
  const CONGES = [['2026-12-25', '2027-01-04']];
  const conge = d => { const j = d.toISOString().slice(0, 10); return CONGES.some(([a, b]) => j >= a && j <= b); };
  const etat = (quand = new Date()) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(quand).map(x => [x.type, x.value]));
    const jour = new Date(Date.UTC(+p.year, p.month - 1, +p.day)), h = +p.hour + p.minute / 60, n = jour.getUTCDay();
    const clos = conge(jour); if (H[n] && !clos && ferie(jour)) return { n, t: L.ferie };
    if (H[n] && !clos && h >= H[n][0] && h < H[n][1]) return { n, o: 1, t: L.ouvert(H[n][1]) };
    for (let i = H[n] && h < H[n][0] ? 0 : 1; i < 45; i++) { const d = new Date(+jour + i * 864e5), k = d.getUTCDay(); if (H[k] && !ferie(d) && !conge(d)) return { n, t: L.ferme(i, k, H[k][0], i > 1 && conge(new Date(+d - 864e5)) && new Intl.DateTimeFormat(LG === 'en' ? 'en-GB' : LG, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d)) }; }
  };
  window.etatSalon = etat;
  const e = etat();
  $$('[data-etat]').forEach(x => { x.textContent = e.t; x.classList.toggle('ouvert', !!e.o); });
  $$('.horaires [data-jour="' + e.n + '"]').forEach(x => x.classList.add('jour'));

  // 5. Votre prix : un miroir, une ou deux questions, un prix
  $$('.cherche').forEach(b => {
    const D = JSON.parse($('script', b).textContent), glaces = $$('.glaces button', b), etapes = $('.etapes', b), boite = $('.cherche__i', b), d = $('.cherche__d', b), bt = $('.bouton', d), pla = bt.href, [prix, dur, qui, ou] = $$('p', d);
    let s, ks, choix = [], affiche = 0, course;
    const memo = [], photos = {}, photo = c => { if (!photos[c.ph]) { const im = photos[c.ph] = new Image(); im.alt = ''; im.src = R + 'img/' + c.ph + '.webp'; im.style.setProperty('--p', c.cad); } return photos[c.ph]; };
    // Un choix peut avoir sa propre photo, sinon c'est celle de la prestation
    let vise; const expose = c => { const i = photo(c); vise = c.ph; i.decode().catch(() => {}).then(() => { if (vise === c.ph && !(boite.lastChild && boite.lastChild.src === i.src)) fondu(boite, copie(i), 380); }); };
    const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const compte = (vers, avant) => { cancelAnimationFrame(course); const de = affiche, t0 = performance.now(); affiche = vers; const ecrit = v => { prix.replaceChildren(); if (avant) { const m = document.createElement('small'); m.textContent = avant === 2 ? L.forf : L.des; prix.append(m); } prix.append(L.prix(v)); }; if (calme || !de) return ecrit(vers); const pas = t => { const k = Math.min(1, (t - t0) / 260), e = 1 - (1 - k) ** 3; ecrit(Math.round(de + (vers - de) * e)); if (k < 1) course = requestAnimationFrame(pas); }; course = requestAnimationFrame(pas); setTimeout(() => { if (affiche === vers) { cancelAnimationFrame(course); ecrit(vers); } }, 380); };
    // Mots mis en avant, phrase, détails : tout vient de FICHE dans planity.mjs
    const colle = t => t.replace(/(\d) %/g, '$1\u00a0%').replace(/Marie-Jo/g, 'Marie\u2060-\u2060Jo');
    const gras = (e, t) => { e.replaceChildren(...colle(t).split('*').map((x, k) => k % 2 ? Object.assign(document.createElement('strong'), { textContent: x }) : x)); return e; }; // *mot* = en gras
    const textes = i => { const pl = $('.plus', b), c = $('.cles', b); c.textContent = i.c || ''; c.hidden = !i.c; gras($('.desc', b), i.e); $$('.desc.suivi', b).forEach(x => x.remove()); $('.desc', b).after(...(i.e2 || []).map(t => gras(Object.assign(document.createElement('p'), { className: 'desc suivi' }), t))); pl.hidden = !i.l2.length; $('div', pl).replaceChildren(...i.l2.map(t => Object.assign(document.createElement('p'), { textContent: colle(t) }))); };
    const dessine = (foyer, neuf) => {
      etapes.replaceChildren(); let n = s, k = 0, vu = s;
      while (!n.id) {
        const f = document.createElement('fieldset'), l = document.createElement('legend'), z = document.createElement('div'), niv = k; l.textContent = n.q; f.append(l, z);
        choix[k] = Math.min(choix[k] || 0, n.o.length - 1); if ((neuf || foyer && foyer[0] < k) && /^Marie-Jo/.test(n.o[0].t)) choix[k] = 0; // une autre longueur : on repart de Marie-Jo
        n.o.forEach((o, i) => { const lb = document.createElement('label'), r = document.createElement('input'); r.type = 'radio'; r.name = 'etape' + niv; r.checked = i === choix[niv]; r.onchange = () => { choix[niv] = i; dessine([niv, i]); }; lb.append(r, o.t.replace('Marie-Jo', 'Marie\u2060-\u2060Jo')); z.append(lb); });
        etapes.append(f); n = n.o[choix[k]]; if (n.ph) vu = n; k++;
      }
      if (foyer) $$('fieldset', etapes)[foyer[0]].querySelectorAll('input')[foyer[1]].focus({ preventScroll: true });
      expose(vu); const i = D.i[n.id]; d.classList.toggle('mot', !!i.x); if (i.x) { cancelAnimationFrame(course); affiche = 0; prix.textContent = i.x; } else compte(i.p, i.d && i.k ? 2 : i.d);
      dur.textContent = i.x ? i.m : i.a ? L.appl(i.m) : i.m ? L.comptez(i.m) : L.selon;
      qui.replaceChildren(...(i.q || []).map(t => Object.assign(document.createElement('span'), { textContent: t.replace(/Marie-Jo/g, 'Marie\u2060-\u2060Jo') }))); qui.hidden = !i.q;
      textes(i); gras(ou, i.x ? i.n : i.f || (i.l ? '' : L.tel)); ou.hidden = !ou.textContent; ou.classList.toggle('inclus', !!i.g);
      bt.firstChild.textContent = i.l ? L.res : L.app; bt.href = i.l ? pla + (i.l === 1 ? '' : '?serviceId=' + i.l) : 'tel:+33145228494';
      try { sessionStorage.setItem(D.v || 'choix3', JSON.stringify([D.c.indexOf(s), choix])); } catch {}
    };
    const prend = (k, clic, avant) => {
      s = D.c[k]; ks = k; choix = memo[k] = avant || memo[k] || []; glaces.forEach((g, i) => { g.setAttribute('aria-checked', i === k); g.tabIndex = i === k ? 0 : -1; });

      $('.cherche__c h3', b).textContent = colle(s.long || s.t); $('.plus', b).open = false; dessine(null, !avant);
      if (clic) { const r = glaces[k].parentElement; if (r.scrollWidth > r.clientWidth) r.scrollTo({ left: glaces[k].offsetLeft - r.clientWidth / 2 + glaces[k].offsetWidth / 2, behavior: 'smooth' }); }
    };
    glaces.forEach((g, k) => { g.onclick = () => prend(k, 1); g.onkeydown = e => { const p = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (p) { e.preventDefault(); const n = (k + p + glaces.length) % glaces.length; prend(n, 1); glaces[n].focus(); } }; });
    // Les photos sont prêtes avant qu'on arrive dessus
    new IntersectionObserver(([e], o) => { if (e.isIntersecting && boite.offsetWidth) { D.c.forEach(c => [c, ...(c.o || [])].forEach(x => x.ph && photo(x))); o.disconnect(); } }, { rootMargin: '900px 0px' }).observe(b);
    let m; try { m = JSON.parse(sessionStorage.getItem(D.v || 'choix3')); } catch {} // au retour de Planity, le choix est encore là
    m && D.c[m[0]] ? prend(m[0], 0, m[1]) : prend(0);
    // Un lien du menu (index.html#brushing) ou d'une réponse (index.html#ta-tricho) ouvre l'outil déjà réglé
    const chemin = (n, id, c) => n.id ? (n.id === id ? c : null) : n.o.reduce((r, o, i) => r || chemin(o, id, [...c, i]), null);
    const ouvre = (h, doux) => {
      if (h !== 'votre-prix') { let k = glaces.findIndex(g => g.dataset.a === h), c = []; if (k < 0) k = D.c.findIndex(s => (c = chemin(s, h, []))); if (k < 0) return false; prend(k, 0, c); }
      history.replaceState(history.state, '', '#votre-prix'); b.scrollIntoView({ behavior: doux && !calme ? 'smooth' : 'instant' }); return true;
    };
    const ici = u => u.pathname.replace(/index\.html$/, '');
    document.addEventListener('click', e => { const a = e.target.closest('a[href*="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.dataset.langue || ici(a) !== ici(location) || a.host !== location.host) return; if (ouvre(a.hash.slice(1), 1)) { e.preventDefault(); $$('dialog[open]').forEach(x => x.close()); glaces[ks].focus({ preventScroll: true }); } });
    { const h = location.hash.slice(1); if (h && h !== 'votre-prix' && ouvre(h) && document.readyState !== 'complete') { const y = scrollY; addEventListener('load', () => { if (Math.abs(scrollY - y) < 4) b.scrollIntoView({ behavior: 'instant' }); }, { once: true }); } }
  });

  // 7. Tri de la galerie, adresse comprise (realisations.html#couleur)
  const filtres = $$('[data-filtre]');
  if (filtres.length) {
    const trie = f => { filtres.forEach(b => b.setAttribute('aria-pressed', b.dataset.filtre === f)); $$('.galerie li').forEach(li => { li.hidden = !!f && li.dataset.famille !== f; li.classList.add('la'); }); };
    filtres.forEach(b => b.addEventListener('click', () => { trie(b.dataset.filtre); history.replaceState(null, '', b.dataset.filtre ? '#' + b.dataset.filtre : location.pathname); }));
    const lit = () => { const f = location.hash.slice(1); if (f && filtres.some(b => b.dataset.filtre === f)) { trie(f); $('#photos').scrollIntoView(); } };
    addEventListener('hashchange', lit); lit();
  }

  // 8. Photo en grand, avec le lien vers le prix
  if ($('.voir')) {
    const fl = d => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.300"><path d="' + d + '"/></svg>';
    const l = document.createElement('dialog'); l.className = 'loupe'; l.setAttribute('aria-label', L.loupe[0]);
    l.innerHTML = '<img alt=""><div class="loupe__b"><p></p><a class="lien"></a></div><button class="av" aria-label="' + L.loupe[1] + '">' + fl('M15 4l-8 8 8 8') + '</button><button class="ap" aria-label="' + L.loupe[2] + '">' + fl('M9 4l8 8-8 8') + '</button><button class="x" autofocus aria-label="' + L.loupe[3] + '">' + fl('M5 5l14 14M19 5L5 19') + '</button>';
    document.body.append(l);
    let liste = [], k = 0;
    const va = n => { k = (n + liste.length) % liste.length; const a = liste[k], i = $('img', l), z = $('.lien', l); i.src = a.getAttribute('href'); i.alt = $('img', a).alt; $('p', l).textContent = $('span', a).textContent; z.textContent = a.dataset.lien; z.href = a.dataset.vers; };
    $$('.voir').forEach(a => a.addEventListener('click', ev => { if (ev.metaKey || ev.ctrlKey) return; ev.preventDefault(); liste = $$('.voir').filter(x => !x.closest('li').hidden); va(liste.indexOf(a)); l.showModal(); }));
    $('.av', l).onclick = () => va(k - 1); $('.ap', l).onclick = () => va(k + 1); $('.x', l).onclick = () => l.close();
    l.addEventListener('click', ev => { if (ev.target === l || ev.target.tagName === 'IMG') l.close(); });
    l.addEventListener('keydown', ev => { if (ev.key === 'ArrowLeft') va(k - 1); if (ev.key === 'ArrowRight') va(k + 1); });
    let x0; l.addEventListener('touchstart', ev => { x0 = ev.touches[0].clientX; }, { passive: true }); l.addEventListener('touchend', ev => { const dx = ev.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) va(k + (dx < 0 ? 1 : -1)); });
  }

  // Une gamme ouverte à la fois : boutons des gammes, onglets Marcapar, et liens vers une gamme (produits.html#recharges)
  $$('[role=tablist]').forEach(l => {
    const bs = $$('[role=tab]', l), pan = b => document.getElementById(b.getAttribute('aria-controls')), doux = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
    const choisit = (b, va) => { bs.forEach(x => { const o = x === b; x.setAttribute('aria-selected', o); x.tabIndex = o ? 0 : -1; pan(x).hidden = !o; }); dispatchEvent(new Event('resize')); if (va) { const y = pan(b).getBoundingClientRect().top; if (y > innerHeight * .55) scrollBy({ top: y - innerHeight * .4, behavior: doux }); } };
    bs.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.onclick = () => choisit(b, 1); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = bs[(i + d + bs.length) % bs.length]; n.focus(); choisit(n); } }; });
    const lit = h => { const b = bs.find(x => x.getAttribute('aria-controls') === h); if (b) { choisit(b); l.scrollIntoView({ behavior: doux, block: 'start' }); } return b; };
    document.addEventListener('click', e => { const a = e.target.closest('a[href*="#"]'); if (a && a.host === location.host && a.pathname === location.pathname && lit(a.hash.slice(1))) { e.preventDefault(); history.replaceState(null, '', a.hash); $$('dialog[open]').forEach(x => x.close()); } });
    addEventListener('hashchange', () => lit(location.hash.slice(1))); if (location.hash) addEventListener('load', () => lit(location.hash.slice(1)), { once: true });
  });
  // Raccourcis au-dessus d'une longue étagère : elle glisse jusqu'à la famille touchée
  $$('.va button').forEach(b => b.onclick = () => { const u = $('ul', b.closest('.rayon')), li = u.children[b.dataset.va]; u.scrollTo({ left: u.scrollLeft + li.getBoundingClientRect().left - u.getBoundingClientRect().left - parseFloat(getComputedStyle(u).paddingLeft), behavior: 'smooth' }); });

  // 8. Rayons de produits : flèches, éteintes en bout de rayon, cachées si tout tient à l'écran
  $$('.rayon').forEach(r => { const u = $('ul', r), f = $$('.fleches button', r);
    const va = () => { const reste = u.scrollWidth - u.clientWidth; f[0].parentNode.hidden = reste < 8; f[0].disabled = u.scrollLeft < 8; const d = u.lastElementChild.offsetLeft - u.offsetLeft * (getComputedStyle(u).position === 'static') - parseFloat(getComputedStyle(u).paddingLeft); f[1].disabled = u.scrollLeft > Math.min(reste, d) - 8; };
    f.forEach(b => b.onclick = () => { const g = parseFloat(getComputedStyle(u).paddingLeft), p = [...u.children].map(x => x.offsetLeft - u.offsetLeft * (getComputedStyle(u).position === 'static') - g), k = u.scrollLeft, v = b.dataset.pas > 0 ? p.find(x => x > k + 12) : p.filter(x => x < k - 12).pop(); u.scrollTo({ left: v ?? (b.dataset.pas > 0 ? u.scrollWidth : 0), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
    u.addEventListener('scroll', va, { passive: true }); addEventListener('resize', va); va(); });

  // Un produit touché s'avance et montre sa phrase ; un second toucher le repose
  document.addEventListener('click', e => { if (e.target.closest('.dit')) return; const p = e.target.closest('.famille figure, .marca .rayon li'), deja = p && p.classList.contains('vu'); $$('.rayon .vu').forEach(x => x.classList.remove('vu')); if (!p || deja || !matchMedia('(hover:none)').matches) return; p.classList.add('vu'); p.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); });

  // Avant, après : le trait suit le doigt ; il se place tout seul la première fois qu'on le voit
  $$('.aa').forEach(a => { const i = $('input', a), pose = v => a.style.setProperty('--x', v + '%'); let touche = false;
    i.addEventListener('input', () => { touche = true; pose(i.value); });
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now(); const va = t => { if (touche) return; const k = Math.min(1, Math.max(0, (t - t0) / 1300)); pose(50 + 42 * (1 - k) ** 3); if (k < 1) requestAnimationFrame(va); }; requestAnimationFrame(va); }, { threshold: .45 }); o.observe(a); });

  // 9. Entrée douce, seulement pour ce qui est sous l'écran
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const o = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('la'); o.unobserve(x.target); } }), { rootMargin: '0px 0px -6% 0px' });
    $$('main .filet, .grille li, .grandtexte, .carte, .porte__t, .scene__t, .avis2 .cadre').forEach(x => { if (x.getBoundingClientRect().top > innerHeight) { x.classList.add('entre'); o.observe(x); } });
  }

  // 10. Panier : les produits sont mis de côté, retirés et payés au salon. La commande part par mail, rien n'est encaissé ici
  {
    const X = { fr: { t: 'Votre panier', vide: 'Votre panier est vide.', voir: 'Voir les produits', ajoute: 'Ajouté. Voir le panier', aj: 'Ajouter au panier', sal: 'Prix au salon', tot: 'Total', plus: 'plus les produits au prix du salon', regle: (s, e) => 'Offre du moment : ' + s + ' produits achetés, à partir de ' + e + ', un format voyage offert.', manque: (p, e) => 'Il manque ' + [p && p + (p > 1 ? ' produits' : ' produit'), e].filter(Boolean).join(' et ') + '.', verif: 'Le total se vérifie au salon, avec le prix de vos produits.', gagne: 'Votre format voyage est offert.', dispo: 'Selon les disponibilités du moment', cad: 'Format voyage', ech: 'Échantillon', off: 'Offert', moins: 'Retirer un', un: 'Ajouter un', ret: 'À retirer au salon', retp: '8 rue de l’Isly, Paris 8. Vous payez sur place.', nom: 'Votre nom', tel: 'Votre téléphone', jour: 'Jour de passage', env: 'Continuer', pret: 'Votre commande est prête', pretp: 'Envoyez-la au salon par mail. Nous vous confirmons quand vos produits sont là : attendez notre réponse avant de passer.', b: ['Ouvrir Gmail', 'Autre messagerie', 'Copier la commande', 'Commande copiée', 'Revenir au panier'], obj: 'Produits à mettre de côté', bjr: 'Bonjour,\n\nJe voudrais passer prendre ces produits au salon :', fer: 'Fermer', sh: 'shampoing', ma: 'masque', colo: 'Coloration végétale', rec: n => 'Recharge ' + n },
      en: { t: 'Your basket', vide: 'Your basket is empty.', voir: 'See the products', ajoute: 'Added. See the basket', aj: 'Add to basket', sal: 'Price at the salon', tot: 'Total', plus: 'plus the products priced at the salon', regle: (s, e) => 'Current offer: buy ' + s + ' products, spend ' + e + ' or more, get a travel size free.', manque: (p, e) => 'You need ' + [p && p + ' more product' + (p > 1 ? 's' : ''), e && e + (p ? '' : ' more')].filter(Boolean).join(' and ') + '.', verif: 'We check the total at the salon, with the price of your products.', gagne: 'Your travel size is free.', dispo: 'Subject to availability', cad: 'Travel size', ech: 'Sample', off: 'Free', moins: 'Remove one', un: 'Add one', ret: 'Collect at the salon', retp: '8 rue de l’Isly, Paris 8. You pay there.', nom: 'Your name', tel: 'Your phone number', jour: 'Collection day', env: 'Continue', pret: 'Your order is ready', pretp: 'Send it to the salon by email. We will confirm when your products are here: please wait for our reply before coming.', b: ['Open Gmail', 'Other email app', 'Copy the order', 'Order copied', 'Back to the basket'], obj: 'Products to set aside', bjr: 'Hello,\n\nI would like to collect these products at the salon:', fer: 'Close', sh: 'shampoo', ma: 'mask', colo: 'Plant-based colour', rec: n => n + ' refill' },
      es: { t: 'Su cesta', vide: 'Su cesta está vacía.', voir: 'Ver los productos', ajoute: 'Añadido. Ver la cesta', aj: 'Añadir a la cesta', sal: 'Precio en el salón', tot: 'Total', plus: 'más los productos con precio en el salón', regle: (s, e) => 'Oferta del momento: ' + s + ' productos, a partir de ' + e + ', un formato viaje gratis.', manque: (p, e) => 'Le falta ' + [p && p + (p > 1 ? ' productos' : ' producto'), e].filter(Boolean).join(' y ') + '.', verif: 'El total se comprueba en el salón, con el precio de sus productos.', gagne: 'Su formato viaje es gratis.', dispo: 'Según disponibilidad', cad: 'Formato viaje', ech: 'Muestra', off: 'Gratis', moins: 'Quitar uno', un: 'Añadir uno', ret: 'Recogida en el salón', retp: '8 rue de l’Isly, París 8. Se paga allí.', nom: 'Su nombre', tel: 'Su teléfono', jour: 'Día de recogida', env: 'Continuar', pret: 'Su pedido está listo', pretp: 'Envíelo al salón por correo. Le confirmamos cuando sus productos estén aquí: espere nuestra respuesta antes de venir.', b: ['Abrir Gmail', 'Otro correo', 'Copiar el pedido', 'Pedido copiado', 'Volver a la cesta'], obj: 'Productos para apartar', bjr: 'Hola:\n\nMe gustaría recoger estos productos en el salón:', fer: 'Cerrar', sh: 'champú', ma: 'mascarilla', colo: 'Coloración vegetal', rec: n => 'Recarga ' + n } }, x = X[LG] || X.fr;
    const sac = $('.sac'), offre = $('.offrem'), ADR = 'airambiant.w@gmail.com';
    let P = {}; try { P = JSON.parse(localStorage.getItem('panier')) || {}; } catch {}
    const memoire = c => { try { return localStorage.getItem(c) || ''; } catch { return ''; } }, [seuil, mini, ech] = (offre ? offre.dataset.seuil + '|' + offre.dataset.min + '|' + offre.dataset.ech : memoire('offre')).split('|').map(Number).concat(0, 0);
    if (offre || /produits(\.html|\/)$/.test(location.pathname)) try { localStorage.setItem('offre', offre ? [seuil, mini, ech].join('|') : ''); localStorage.removeItem('voyages'); localStorage.removeItem('cadeau'); } catch {}
    // Offre du moment : assez de produits ET assez d'euros (offre.json). Un produit sans prix en ligne se vérifie au salon
    const f = (t, txt, o) => Object.assign(document.createElement(t), txt == null ? {} : { textContent: txt }, o), prix = v => LG === 'en' ? '€' + v.toFixed(2) : v.toFixed(2).replace('.', ',') + NB + '€', nb = () => Object.values(P).reduce((s, a) => s + a.q, 0);
    // Le nom écrit dans le panier : « MOMO, shampoing », « More Inside, spray au sel marin », « Recharge MOMO », « Coloration végétale, chêne foncé »
    const fiche = (b, l = $('.fmt :checked', b.parentNode)?.parentNode) => { const li = b.closest('li'), fig = b.closest('figure'), id = b.dataset.id, t = $('h4', li).textContent, bas = s => s[0].toLowerCase() + s.slice(1), c = fig && $('figcaption', fig).textContent, n = /^rf-/.test(id) ? x.rec(c) : /^ks-/.test(id) ? x.colo + ', ' + bas(t) : /^kc-/.test(id) ? t + ' Marcapar' : fig ? (li.dataset.g || (/^oi-/.test(id) ? 'OI' : t)) + ', ' + bas(c) : t + ', ' + (/k-(m|remark|algues)/.test(id) ? x.ma : x.sh); return { n, c: $('span', l || $('.px', b.parentNode)).textContent, p: l ? +$('input', l).value : +b.dataset.p, i: $(fig ? 'img' : 'img.b', fig || li).getAttribute('src').replace(/^(\.\.)?\//, '') }; };
    delete P['k-masque']; // masque Équilibre : retiré de la vente
    // Deux formats sur la même fiche : le petit est une ligne à part dans le panier
    const cle = b => b.dataset.id + ($('.fmt label:nth-child(2) :checked', b.parentNode) ? '-petit' : '');
    $$('.ajout').forEach(b => { const [g, q] = $$('.fmt label', b.parentNode), id = b.dataset.id; if (P[id]) Object.assign(P[id], fiche(b, g)); if (q && P[id + '-petit']) Object.assign(P[id + '-petit'], fiche(b, q)); });
    const garde = () => { try { localStorage.setItem('panier', JSON.stringify(P)); } catch {} const n = nb(); $('b', sac).textContent = n || ''; sac.hidden = !n && !$('.ajout'); sac.setAttribute('aria-label', x.t + (n ? ' (' + n + ')' : '')); };
    let d;
    const jours = () => { const r = []; const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date()).split('-'), z = Date.UTC(+p[0], p[1] - 1, +p[2]); for (let i = 1; r.length < 8 && i < 60; i++) { const j = new Date(z + i * 864e5); if (H[j.getUTCDay()] && !ferie(j) && !conge(j)) r.push(new Intl.DateTimeFormat(LG, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(j)); } return r; };
    const lignesP = () => Object.values(P).map(a => a.q + ' x ' + a.n + ' (' + a.c + ') : ' + (a.p ? prix(a.p * a.q) : x.sal));
    const total = () => { const v = Object.values(P), s = v.reduce((t, a) => t + a.p * a.q, 0), sans = v.some(a => !a.p); return s ? prix(s) + (sans ? ' ' + x.plus : '') : x.sal; };
    const somme = () => Object.values(P).reduce((t, a) => t + a.p * a.q, 0), gagne = () => seuil && nb() >= seuil && somme() >= mini, cadeaux = () => [gagne() && x.cad, ech && nb() >= ech && x.ech].filter(Boolean);
    const court = t => { t = t.replace(/^(Votre|Your|Su) /, ''); return t[0].toUpperCase() + t.slice(1); };
    const saisi = { nom: '', tel: '', jour: '' };
    const montre = pret => {
      if (!d) { d = f('dialog', null, { className: 'panier' }); document.body.append(d); d.addEventListener('click', e => { if (e.target === d) d.close(); }); }
      d.setAttribute('aria-label', x.t); const n = nb(), corps = f('div', null, { className: 'panier__c' }), fer = f('button', x.fer, { type: 'button', className: 'ferme lien', onclick: () => d.close() });
      const tete = f('div', null, { className: 'panier__h' }); tete.append(f('h2', pret && n ? x.pret : x.t), fer);
      if (!n) { const a = f('a', x.voir, { className: 'lien', href: (document.documentElement.dataset.produits || 'produits.html') + '#davines', onclick: () => d.close() }); corps.append(f('p', x.vide), a); }
      else if (pret) {
        const txt = x.bjr + '\n\n' + [...lignesP(), ...cadeaux().map(c => '1 x ' + c + ' (' + x.dispo.toLowerCase() + ') : ' + x.off)].join('\n') + '\n\n' + x.tot + ' : ' + total() + '\n' + x.jour + ' : ' + saisi.jour + '\n' + court(x.nom) + ' : ' + saisi.nom + '\n' + court(x.tel) + ' : ' + saisi.tel + '\n';
        const su = encodeURIComponent(x.obj + ', ' + saisi.nom), bo = encodeURIComponent(txt), g = f('a', null, { className: 'bouton', href: 'https://mail.google.com/mail/?view=cm&fs=1&to=' + ADR + '&su=' + su + '&body=' + bo, target: '_blank', rel: 'noopener' }), mel = 'mailto:' + ADR + '?subject=' + su + '&body=' + bo; g.append(f('span', x.b[0])); if (matchMedia('(hover:none)').matches) { g.href = mel; g.removeAttribute('target'); g.firstChild.textContent = x.obj; }
        const c = f('button', x.b[2], { type: 'button', className: 'lien' }); c.onclick = () => navigator.clipboard.writeText(ADR + '\n\n' + txt).then(() => { c.textContent = x.b[3]; }, () => getSelection().selectAllChildren($('.recap', d)));
        const act = f('div', null, { className: 'panier__a' }); act.append(g, f('a', x.b[1], { className: 'lien', href: mel }), c, f('button', x.b[4], { type: 'button', className: 'lien', onclick: () => montre() }));
        corps.append(f('p', x.pretp), f('p', txt.trim(), { className: 'recap' }), act);
      } else {
        const ul = f('ul');
        Object.entries(P).forEach(([id, a]) => { const li = f('li'), im = f('img', null, { src: R + a.i, alt: '' }), z = f('div'), q = f('div', null, { className: 'qte' }), bouge = v => { a.q += v; if (a.q < 1) delete P[id]; garde(); montre(); const s = $('[data-l="' + id + (v > 0 ? '+' : '-') + '"]', d) || $('.ferme', d); s.focus(); };
          const mo = f('button', '−', { type: 'button', onclick: () => bouge(-1) }), pl = f('button', '+', { type: 'button', onclick: () => bouge(1) }); mo.dataset.l = id + '-'; pl.dataset.l = id + '+'; mo.setAttribute('aria-label', x.moins + ' : ' + a.n); pl.setAttribute('aria-label', x.un + ' : ' + a.n);
          z.append(f('b', a.n), f('span', a.c)); q.append(mo, f('span', a.q), pl); li.append(im, z, q, f('strong', a.p ? prix(a.p * a.q) : x.sal, { className: a.p ? '' : 'sans' })); ul.append(li); });
        cadeaux().forEach(c => { const li = f('li', null, { className: 'cadeau' }), z = f('div'); z.append(f('b', c), f('span', x.dispo)); li.append(c === x.cad ? f('img', null, { src: R + 'img/offre-voyage.webp', alt: '' }) : f('i'), z, f('strong', x.off)); ul.append(li); });
        if (seuil) { const mp = Math.max(0, seuil - n), me = Math.max(0, mini - somme()), sans = Object.values(P).some(a => !a.p); corps.append(f('p', gagne() ? x.gagne : x.regle(seuil, LG === 'en' ? '€' + mini : mini + NB + '€') + ' ' + (sans && !mp ? x.verif : x.manque(mp, sans ? '' : me ? prix(me) : '')), { className: 'panier__o' + (gagne() ? ' oui' : '') })); }
        const tot = f('p', null, { className: 'panier__t' }); tot.append(f('span', x.tot), f('strong', total()));
        const fo = f('form'), ch = (nom, lab, el) => { const l = f('label', lab); el.name = nom; el.required = true; el.value = saisi[nom] || el.value; el.oninput = () => { saisi[nom] = el.value; }; l.append(el); return l; }, s = f('select'); jours().forEach(j => s.append(f('option', j)));
        fo.append(f('h3', x.ret), f('p', x.retp), ch('jour', x.jour, s), ch('nom', x.nom, f('input', null, { type: 'text', autocomplete: 'name' })), ch('tel', x.tel, f('input', null, { type: 'tel', autocomplete: 'tel' })));
        const go = f('button', null, { type: 'submit', className: 'bouton' }); go.append(f('span', x.env)); fo.append(go); fo.onsubmit = e => { e.preventDefault(); saisi.jour = s.value; montre(1); };
        corps.append(ul, tot, fo);
      }
      d.replaceChildren(tete, corps); if (!d.open) d.showModal(); else d.scrollTop = pret ? 0 : d.scrollTop;
    };
    sac.onclick = () => montre();
    $$('.ajout').forEach(b => { let tps; b.onclick = () => { if (b.classList.contains('mis')) return montre(); const id = cle(b); P[id] = { ...fiche(b), q: (P[id] ? P[id].q : 0) + 1 }; garde(); b.classList.add('mis'); b.textContent = x.ajoute; clearTimeout(tps); tps = setTimeout(() => { b.classList.remove('mis'); b.textContent = x.aj; }, 5000); }; $$('.fmt input', b.parentNode).forEach(i => { i.onchange = () => { clearTimeout(tps); b.classList.remove('mis'); b.textContent = x.aj; }; }); });
    garde();
  }
})();
