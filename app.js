(() => {
  'use strict';

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Minimal offline fallback until breaches.json loads (breaches.json overrides matching IDs). */
  let LIB = [
    {
      id: 'hargreaves-lansdown',
      name: 'Hargreaves Lansdown',
      short: 'HL',
      match: 'hargreaves|\\bhl\\b|hl\\.co\\.uk',
      email: 'privacy@hl.co.uk',
      form: '',
      phone: '0117 900 9000',
      ref: 'HL client number',
      acc: 'e.g. ISA, SIPP, Fund and Share Account',
      date: '2026-12-09',
      title: 'Important information about your data',
      channel: 'secure messages in my HL account',
      law: 'UK GDPR',
      reg: "Information Commissioner's Office",
      regUrl: 'https://ico.org.uk/make-a-complaint/',
      leaked: ['name', 'dob', 'ni', 'nat', 'contact', 'address', 'balances'],
      never: 'HL says it will never ask you to install software or share your screen, move money to another account, give your full login or secure number, or pay through a link.',
      extra: {
        t: 'Claim your free credit monitoring by 20 March 2027',
        d: 'HL is offering 12 months of TransUnion TrueIdentity free. Type the TransUnion address yourself rather than tapping an emailed link, as scammers will copy that email. Sign-ups have been slow, and your free statutory credit reports work meanwhile.'
      },
      sector: 'investment'
    },
    {
      id: 'ryanair',
      name: 'Ryanair',
      short: 'Ryanair',
      match: 'ryanair|apexx',
      email: 'DPO@ryanair.com',
      form: 'https://help.ryanair.com/hc/en-gb/sections/32058153074577-Data-Protection',
      phone: '',
      ref: 'Booking reference',
      acc: 'e.g. the booking affected',
      date: '2026-12-11',
      title: '',
      channel: 'my myRyanair account or the email address linked to my bookings',
      notice: 'Your public statement of 11 December 2026 confirmed that a data breach at your third-party payment provider, APEXX, affected the names, contact details and booking references of around 500,000 passengers. I am writing to find out whether my data was included.',
      law: 'GDPR',
      reg: 'Data Protection Commission (Ireland)',
      regUrl: 'https://www.dataprotection.ie',
      leaked: ['name', 'contact', 'booking'],
      noAsk: ['transfer'],
      extra: {
        t: 'Expect fake refund and compensation messages',
        d: 'Scammers now hold your name, contact details and booking reference, so messages quoting them will look real. Never pay or give card details from a message. Check bookings only by typing ryanair.com yourself.'
      },
      sector: 'airline'
    }
  ];

  const BROKERS = [
    { id: 'experian', name: 'Experian', kind: 'Credit agency and marketing', email: 'uk.dpo@experian.com', form: 'https://www.experian.co.uk/privacy/consumer-information-portal/opt-out-options/', cra: 1 },
    { id: 'equifax', name: 'Equifax', kind: 'Credit agency and marketing', email: 'UKDPO@equifax.com', cra: 1 },
    { id: 'transunion', name: 'TransUnion', kind: 'Credit agency and marketing', email: 'dpo@transunion.co.uk', cra: 1 },
    { id: 'caci', name: 'CACI (Ocean database)', kind: 'Marketing broker', email: 'compliance@caci.co.uk' },
    { id: 'acxiom', name: 'Acxiom UK', kind: 'Marketing broker', email: 'dataprotection@acxiom.com' },
    { id: '192', name: '192.com', kind: 'People search site', email: 'feedback@192.com', form: 'https://www.192.com/c01/new-request/' }
  ];

  const DATA = [
    ['name', 'Name', 'name', /\bname\b/i],
    ['dob', 'Date of birth', 'date of birth', /date of birth|\bdob\b/i],
    ['ni', 'National Insurance number', 'National Insurance number', /national insurance|\bni number\b/i],
    ['contact', 'Email and phone', 'contact details', /contact (information|details)|email address|phone number|telephone/i],
    ['address', 'Home address', 'home address', /(home|postal|residential|delivery|billing) address|^\s*address\s*$/im],
    ['nat', 'Nationality', 'nationality', /nationall?ity/i],
    ['booking', 'Booking reference', 'booking reference numbers', /booking ref|order (number|details|history)/i],
    ['health', 'Health information', 'health or medical information, including consultations and prescriptions', /health (information|data|record)|medical|prescription|consultation/i],
    ['natid', 'National ID number', 'national identity numbers', /personal (identity|id) number|national register|personnummer|national id(entity)? (number|card)/i],
    ['balances', 'Balances and holdings', 'account balances and holdings', /balance|holding/i],
    ['bank', 'Bank details', 'bank account details', /bank (account|details)|sort code|\biban\b/i],
    ['id', 'ID documents', 'copies of identity documents', /passport|driving licen|identity document/i],
    ['pw', 'Passwords', 'passwords or security details', /password|security question/i],
    ['handle', 'Usernames and aliases', 'account usernames and character or alias names', /user ?names?|gamer ?tags?|character names?|screen names?|display names?|in-game names?|online (handle|alias)/i]
  ];

  const ASKS = [
    ['taken', 'Exactly what was taken', 'The data, field by field', 1, /date of birth|national insurance|field|categor|the (personal )?data (that was |which was )?(accessed|taken|obtained|affected)|included your/i],
    ['acc', 'Which accounts, and when', 'Accounts affected and data date', 1, /\baccounts?\b|\bisa\b|\bsipp\b|as at|valuation/i],
    ['time', 'The timeline', 'Began, discovered, contained', 1, /discover|identified|contain|began|started|first became aware|on \d{1,2} (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i],
    ['how', 'How it happened', 'Supplier or AI involved, data for sale', 1, /supplier|third[- ]party|vendor|phishing|credential|dark web|for sale|published|caused by|root cause|chatbot|artificial intelligence|\bAI\b|automated/i],
    ['full', 'Everything they hold on you', 'Your full Article 15 rights', 1, /attached|enclosed|retention|retain|purposes|shared with|recipients|copy of (your|the) (personal )?(data|information)/i],
    ['flag', 'Flag my account for fraud', 'Extra checks against impersonation', 1, /flag|marker|additional (security|checks|verification)|impersonat/i],
    ['transfer', 'Lock transfers out', 'No transfer without a phone call', 1, /transfer|phone (you|call)|call you|contact you by (phone|telephone)/i],
    ['min', "Delete what they don't need", 'Article 17 erasure', 0, /eras|delet|no longer (need|requir)/i],
    ['source', 'Where they got my data', 'Source and legal basis', 0, /obtained|source|supplied|provided by|partner|competition|giveaway|signed up|purchased|legal basis|legitimate interest|consent/i],
    ['retain', 'Why they still have my data', 'Legal basis and how long they keep it', 0, /retain|retention|keep (your|the) (personal )?(data|information)|legal (obligation|basis)|regulatory requirement|years after/i],
    ['comp', 'Reserve compensation', 'Article 82 claim kept open', 0, /compensat|goodwill|payment|redress/i]
  ];

  /* Where the user lives: '' is the UK. EU and EEA users write under the GDPR and complain to their national authority (Article 77). */
  const DPAS = [
    ['AT', 'Austria', 'Austrian Data Protection Authority (DSB)', 'https://www.dsb.gv.at/'],
    ['BE', 'Belgium', 'Data Protection Authority (APD-GBA, Belgium)', 'https://www.dataprotectionauthority.be/citizen/actions/lodge-a-complaint'],
    ['BG', 'Bulgaria', 'Commission for Personal Data Protection (CPDP, Bulgaria)', 'https://www.cpdp.bg/'],
    ['HR', 'Croatia', 'Personal Data Protection Agency (AZOP, Croatia)', 'https://azop.hr/'],
    ['CY', 'Cyprus', 'Commissioner for Personal Data Protection (Cyprus)', 'https://www.dataprotection.gov.cy/'],
    ['CZ', 'Czech Republic', 'Office for Personal Data Protection (ÚOOÚ, Czech Republic)', 'https://uoou.gov.cz/en'],
    ['DK', 'Denmark', 'Datatilsynet (Danish Data Protection Agency)', 'https://www.datatilsynet.dk/'],
    ['EE', 'Estonia', 'Data Protection Inspectorate (AKI, Estonia)', 'https://www.aki.ee/'],
    ['FI', 'Finland', 'Office of the Data Protection Ombudsman (Finland)', 'https://tietosuoja.fi/en/'],
    ['FR', 'France', "Commission nationale de l'informatique et des libertés (CNIL, France)", 'https://www.cnil.fr/fr/adresser-une-plainte'],
    ['DE', 'Germany', 'data protection authority of my federal state (Germany)', 'https://www.bfdi.bund.de/EN/Service/Anschriften/Laender/Laender-node.html'],
    ['GR', 'Greece', 'Hellenic Data Protection Authority (Greece)', 'https://www.dpa.gr/'],
    ['HU', 'Hungary', 'National Authority for Data Protection and Freedom of Information (NAIH, Hungary)', 'https://naih.hu/data-protection/investigation-by-the-authority'],
    ['IS', 'Iceland', 'Persónuvernd (Icelandic Data Protection Authority)', 'https://island.is/en/complaint-to-the-data-protection-authority'],
    ['IE', 'Ireland', 'Data Protection Commission (Ireland)', 'https://www.dataprotection.ie/individuals/exercising-your-rights/raising-concern-commission'],
    ['IT', 'Italy', 'Garante per la protezione dei dati personali (Italy)', 'https://www.garanteprivacy.it/diritti/come-agire-per-tutelare-i-tuoi-dati-personali/reclamo'],
    ['LV', 'Latvia', 'Data State Inspectorate (Latvia)', 'https://www.dvi.gov.lv/'],
    ['LI', 'Liechtenstein', 'Data Protection Authority (Liechtenstein)', 'https://www.datenschutzstelle.li/'],
    ['LT', 'Lithuania', 'State Data Protection Inspectorate (Lithuania)', 'https://vdai.lrv.lt/'],
    ['LU', 'Luxembourg', 'National Commission for Data Protection (CNPD, Luxembourg)', 'https://cnpd.public.lu/'],
    ['MT', 'Malta', 'Information and Data Protection Commissioner (Malta)', 'https://idpc.org.mt/'],
    ['NL', 'Netherlands', 'Autoriteit Persoonsgegevens (Netherlands)', 'https://klachten.autoriteitpersoonsgegevens.nl'],
    ['NO', 'Norway', 'Datatilsynet (Norwegian Data Protection Authority)', 'https://www.datatilsynet.no/'],
    ['PL', 'Poland', 'Personal Data Protection Office (UODO, Poland)', 'https://uodo.gov.pl/'],
    ['PT', 'Portugal', 'National Data Protection Commission (CNPD, Portugal)', 'https://www.cnpd.pt/'],
    ['RO', 'Romania', 'National Supervisory Authority for Personal Data Processing (ANSPDCP, Romania)', 'https://www.dataprotection.ro/'],
    ['SK', 'Slovakia', 'Office for Personal Data Protection (Slovakia)', 'https://dataprotection.gov.sk/'],
    ['SI', 'Slovenia', 'Information Commissioner (Slovenia)', 'https://www.ip-rs.si/'],
    ['ES', 'Spain', 'Agencia Española de Protección de Datos (AEPD, Spain)', 'https://www.aepd.es/preguntas-frecuentes/13-reclamaciones-ante-aepd-y-ante-otros-organismos-competentes/FAQ-1301-como-puedo-interponer-una-reclamacion-si-han-vulnerado-mis-datos-de-caracter-personal'],
    ['SE', 'Sweden', 'Integritetsskyddsmyndigheten (IMY, Sweden)', 'https://www.imy.se/en/complaint']
  ];

  const dpa = () => DPAS.find(d => d[0] === store.where);
  const isEU = () => !!dpa();
  const juris = o => { const d = dpa(); return d ? { ...o, law: 'GDPR', reg: d[2], regUrl: d[3] } : o; };
  const idNo = () => isEU() ? 'national ID number' : 'National Insurance number';
  const curSym = () => isEU() ? '€' : '£';
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { if (!s) return null; const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
  const nice = d => d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const plusMonth = d => { const last = new Date(d.getFullYear(), d.getMonth() + 2, 0).getDate(); return new Date(d.getFullYear(), d.getMonth() + 1, Math.min(d.getDate(), last)); };
  const listJoin = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  /* Storage. v2 lives under redress2; v1 copy mirrored to redress for backward compatibility. */
  const K1 = 'redress', K2 = 'redress2';
  const ITEMK = ['scam', '159', 'activity', 'report', 'nodl', 'bal', 'cifas', 'credit', 'extra', 'handle', '2fa', 'pw', 'bank', 'sweep', 'prevent', 'family', 'log'];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const blankCustom = () => ({ n: '', e: '', r: '', d: '', t: '' });

  function migrate(v1) {
    const st = { v: 2, cases: [], cur: null, ck: { ...(v1.ck || {}) }, log: (v1.log || []).map(x => ({ ...x })), sweep: { ...(v1.sweep || {}) }, pv: { ...(v1.pv || {}) } };
    if (v1.lvl) st.lvl = v1.lvl;
    if (v1.me) st.me = { ...v1.me };
    if (v1.sw) st.sw = { ...v1.sw };
    const ticks = {};
    Object.keys(st.ck).forEach(k => {
      if (!st.ck[k]) return;
      const sfx = ITEMK.filter(i => k.endsWith(i) && k.length > i.length).sort((a, b) => b.length - a.length)[0];
      if (sfx) { const o = k.slice(0, -sfx.length); ticks[o] = (ticks[o] || 0) + 1; }
    });
    const orgs = Object.keys(ticks).sort((a, b) => ticks[b] - ticks[a]);
    const m = v1.me || {};
    if (orgs.length || st.log.length || m.r || m.a) {
      const o = orgs[0] || 'other';
      const c = { id: uid(), org: o, custom: blankCustom(), leaked: null, asks: null, kind: 'first', sent: '', status: 'draft', n: m.n || '', ref: m.r || '', acc: m.a || '', f: !!m.f, nv: !!m.nv, c: m.c || '', reply: '', dec: null, created: iso(today()), moved: 1, unknown: o === 'other' ? 1 : 0 };
      st.cases.push(c); st.cur = c.id; st.log.forEach(x => { x.cs = c.id; }); st.note = 1;
    }
    return st;
  }

  let store = { v: 2, cases: [] };
  try {
    const raw2 = localStorage.getItem(K2);
    if (raw2) store = JSON.parse(raw2);
    else {
      const raw1 = localStorage.getItem(K1);
      if (raw1) { store = migrate(JSON.parse(raw1) || {}); localStorage.setItem(K2, JSON.stringify(store)); }
    }
  } catch (e) {}
  if (!store || typeof store !== 'object') store = { v: 2, cases: [] };
  store.v = 2;
  store.cases = Array.isArray(store.cases) ? store.cases : [];

  const save = () => {
    try {
      localStorage.setItem(K2, JSON.stringify(store));
      const m = { ck: store.ck || {}, log: (store.log || []).map(({ cs, ...x }) => x), sweep: store.sweep || {}, pv: store.pv || {} };
      if (store.lvl) m.lvl = store.lvl;
      if (store.me) m.me = store.me;
      if (store.sw) m.sw = store.sw;
      localStorage.setItem(K1, JSON.stringify(m));
    } catch (e) {}
  };

  /* Theme preference */
  const THEMES = ['', 'light', 'dark'];
  const THEME_LABELS = { '': 'Theme: Auto', light: 'Theme: Light', dark: 'Theme: Dark' };
  function applyTheme() {
    const t = THEMES.includes(store.theme) ? store.theme : '';
    if (t) document.documentElement.dataset.theme = t;
    else document.documentElement.removeAttribute('data-theme');
    const btn = $('#themeToggle');
    if (btn) btn.textContent = THEME_LABELS[t];
  }
  $('#themeToggle').addEventListener('click', () => {
    const idx = THEMES.indexOf(store.theme || '');
    store.theme = THEMES[(idx + 1) % THEMES.length];
    save();
    applyTheme();
  });
  applyTheme();

  const mailto = (to, sub, body) => 'mailto:' + encodeURIComponent(to || '') + '?subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));

  function encodeHeader(s) {
    if (/^[\x20-\x7E]*$/.test(s)) return s;
    const bytes = new TextEncoder().encode(s);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return '=?UTF-8?B?' + btoa(bin) + '?=';
  }

  function buildEml(to, sub, body) {
    const cleanTo = (to || '').replace(/[\r\n]+/g, '');
    const cleanSub = (sub || '').replace(/[\r\n]+/g, ' ');
    return [
      'X-Unsent: 1',
      'To: ' + cleanTo,
      'Subject: ' + encodeHeader(cleanSub),
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: 8bit',
      '',
      (body || '').replace(/\r?\n/g, '\r\n')
    ].join('\r\n');
  }

  const S = { none: true, org: 'hargreaves-lansdown', leaked: new Set(LIB[0].leaked), asks: new Set(ASKS.filter(a => a[3]).map(a => a[0])), kind: 'first', sent: iso(today()), dec: null, view: 'respond' };

  const rawOrg = () => {
    const o = !S.none && LIB.find(x => x.id === S.org);
    if (o) {
      if (!o.email && !o.form) {
        const extraEmail = $('#oEmail') ? $('#oEmail').value.trim() : '';
        return extraEmail ? { ...o, email: extraEmail } : o;
      }
      return o;
    }
    const n = $('#cName').value.trim();
    return {
      id: 'other',
      name: n || 'the company',
      short: n || 'the company',
      email: $('#cEmail').value.trim(),
      ref: $('#cRef').value.trim() || 'Customer number',
      acc: '',
      date: $('#cDate').value,
      title: $('#cTitle').value.trim(),
      channel: 'the secure messaging in my online account',
      leaked: [],
      phone: '',
      law: 'UK GDPR',
      reg: "Information Commissioner's Office",
      regUrl: 'https://ico.org.uk/make-a-complaint/'
    };
  };
  const org = () => juris(rawOrg());
  const me = () => {
    const f = $('#former').checked, nv = $('#never').checked, r = $('#yRef').value.trim();
    return { nv, n: $('#yName').value.trim() || '[Your full name]', r: r || (nv ? 'none, I have never had an account' : f ? 'not known' : '[number]'), a: $('#yAcc').value.trim(), f, c: $('#yClosed').value.trim() };
  };

  /* Views & dynamic page titles */
  const LEDE = {
    respond: ['Your data was breached. Your reply is ready in three minutes.', 'Tap through four steps. Redress writes your legal request, tells you when they must answer, and shows you what to lock down. Nothing you type leaves this screen.'],
    decoder: ['Did they actually answer you?', 'Companies often reply with reassurance instead of answers. Paste their response and Redress shows which of your questions they skipped, then writes the follow-up.'],
    sweep: ['Get off the lists that sell you.', 'Leaked data is worth more when brokers can join it to your address. Send each of them a legal objection in a tap, and tick them off as you go.'],
    prevent: ['Make the next breach hurt less.', 'Pick how far you want to go. Four levels, from ten minutes to a full rebuild, adapted from the Bitcoin Policy UK Privacy Toolkit and matched to what leaked.'],
    privacy: ['Your data stays yours.', 'Redress has no server, no account and no tracking. Here is exactly what happens to what you type, in plain English.'],
    install: ['Keep Redress on your home screen.', 'Install it like an app in a few taps. It opens instantly, works offline and keeps your progress on your device.'],
    casefile: ['Your paper trail, under your own lock.', 'Log every hour and pound this costs you, then keep the whole case in one encrypted file only you can open.']
  };
  const VIEW_TITLE = {
    respond: 'Private data breach response kit',
    decoder: 'Decode their reply',
    sweep: 'Broker sweep',
    prevent: 'Prevent the next one',
    casefile: 'Case file',
    privacy: 'Privacy policy',
    install: 'Install app'
  };

  function updateTitle() {
    /* Company names never go in the page title: a brand name in the title next to a passphrase field is what phishing scanners flag. */
    document.title = S.view === 'respond' ? 'Redress: ' + VIEW_TITLE.respond : VIEW_TITLE[S.view] + ' | Redress';
  }

  function show(v) {
    S.view = v;
    $$('#views button').forEach(b => b.setAttribute('aria-selected', b.dataset.v === v));
    ['respond', 'decoder', 'sweep', 'prevent', 'casefile', 'privacy', 'install'].forEach(k => $('#v-' + k).classList.toggle('hide', k !== v));
    $('#h1').textContent = LEDE[v][0];
    $('#lede').textContent = LEDE[v][1];
    $('#covers').classList.toggle('hide', v !== 'respond');
    if (v === 'decoder') follow();
    if (v === 'sweep') drawBrokers();
    if (v === 'casefile') drawLog();
    if (v === 'prevent') drawPrevent();
    if (v === 'install') drawInstall();
    updateTitle();
    scrollTo({ top: 0 });
  }

  function bindTablist(container, onSelect) {
    container.addEventListener('keydown', e => {
      const tabs = [...container.querySelectorAll('[role=tab]')];
      const idx = tabs.indexOf(document.activeElement);
      if (idx < 0) return;
      let next = idx;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      else return;
      e.preventDefault();
      tabs[next].focus();
      onSelect(tabs[next]);
    });
  }

  $('#views').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const targetHash = '#' + b.dataset.v;
    if (location.hash !== targetHash) location.hash = targetHash;
    else show(b.dataset.v);
  });
  bindTablist($('#views'), b => {
    const targetHash = '#' + b.dataset.v;
    if (location.hash !== targetHash) location.hash = targetHash;
    else show(b.dataset.v);
  });

  function chips(el, items, on, click) {
    el.innerHTML = items.map(i => `<button type="button" class="chip" data-k="${esc(i.k)}" aria-pressed="${on(i.k)}">${esc(i.l)}${i.s ? `<small>${esc(i.s)}</small>` : ''}</button>`).join('');
    el.onclick = e => { const b = e.target.closest('.chip'); if (b) click(b.dataset.k); };
  }

  const orgLabel = o => o.name.replace(/\s+(Stores Limited|Limited|Ltd|SA\/NV|AB|B\.V\.|GmbH.*|SE|LLP|plc)(?=\s|$)/i, '').replace(/^MQ Marqet$/, 'MQ').replace(/\.com$/, '');
  const orgSub = o => (o.law === 'UK GDPR' ? 'UK' : 'EU') + ', ' + nice(parse(o.date));

  function score(o, q) {
    if (!q) return 0;
    const L = orgLabel(o).toLowerCase(), S2 = (o.short || '').toLowerCase();
    if (L.startsWith(q) || S2.startsWith(q)) return 1;
    if ((' ' + L + ' ' + S2).includes(' ' + q)) return 2;
    if (L.includes(q)) return 3;
    try { if (q.length > 2 && new RegExp(o.match, 'i').test(q)) return 4; } catch (e) {}
    return 0;
  }
  function hit(o, q) { return !q || score(o, q) > 0; }
  function hl(txt, q) { const i = q ? txt.toLowerCase().indexOf(q) : -1; return i < 0 ? esc(txt) : esc(txt.slice(0, i)) + '<mark>' + esc(txt.slice(i, i + q.length)) + '</mark>' + esc(txt.slice(i + q.length)); }

  let showAllOrgs = false;

  function drawOrgs() {
    const o = LIB.find(x => x.id === S.org);
    $('#picked').classList.toggle('none', S.none);
    const srcHtml = o && o.src ? `<a class="src-link" href="${esc(o.src)}" target="_blank" rel="noopener">Source notice / report</a>` : '';
    $('#picked').innerHTML = S.none
      ? `<span class="sw"></span><span><b>No company picked yet</b><small>Search below, or paste their breach email</small></span>`
      : o
        ? `<span class="sw"></span><span><b>${esc(orgLabel(o))}</b><small>${o.law === 'UK GDPR' ? 'UK' : 'EU'} breach, announced ${esc(nice(parse(o.date)))}</small>${srcHtml}</span>`
        : `<span class="sw"></span><span><b>Another company</b><small>Fill in their details below</small></span>`;
    $('#orgCount').textContent = `Search ${LIB.length} breaches in the library`;
    const q = $('#orgQ').value.trim().toLowerCase();
    const res = q ? LIB.filter(x => hit(x, q)).sort((a, b) => score(a, q) - score(b, q)) : LIB;
    const cap = showAllOrgs ? res.length : (q ? 8 : 4);
    const shown = res.slice(0, cap);
    $('#orgListLbl').textContent = q
      ? (res.length ? `${res.length} match${res.length === 1 ? '' : 'es'}` : 'No match in the library yet')
      : (showAllOrgs ? `All ${LIB.length} breaches (most recent first)` : 'Most recent breaches');
    $('#orgList').innerHTML = shown.map(x => `<button type="button" class="opt" role="option" data-k="${esc(x.id)}" aria-selected="${!S.none && x.id === S.org}"><span>${hl(orgLabel(x), q)}</span><small>${esc(orgSub(x))}</small></button>`).join('')
      + `<button type="button" class="opt other" role="option" data-k="other" aria-selected="${!S.none && S.org === 'other'}"><span>${q && !res.length ? 'Use "' + esc($('#orgQ').value.trim()) + '" as another company' : 'Not listed? Use another company'}</span><small>Any UK or EU firm</small></button>`;
    const browseBtn = $('#browseAll');
    if (res.length > (q ? 8 : 4)) {
      browseBtn.classList.remove('hide');
      browseBtn.textContent = showAllOrgs
        ? (q ? 'Show fewer matches' : 'Show recent 4 only')
        : (q ? `Show all ${res.length} matches` : `Browse all ${LIB.length} breaches`);
    } else {
      browseBtn.classList.add('hide');
    }
  }

  $('#browseAll').addEventListener('click', () => { showAllOrgs = !showAllOrgs; drawOrgs(); });

  $('#orgList').addEventListener('click', e => {
    const b = e.target.closest('.opt');
    if (!b) return;
    const k = b.dataset.k, typed = $('#orgQ').value.trim();
    if (k === 'other' && typed && !LIB.some(x => hit(x, typed.toLowerCase())) && !$('#cName').value) $('#cName').value = typed;
    $('#orgQ').value = '';
    showAllOrgs = false;
    pickOrg(k);
    if (k === 'other') $('#cName').focus();
  });

  $('#orgList').addEventListener('keydown', e => {
    const opts = [...$('#orgList').querySelectorAll('.opt')];
    const idx = opts.indexOf(document.activeElement);
    if (idx < 0) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); opts[Math.min(idx + 1, opts.length - 1)].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (idx === 0) $('#orgQ').focus(); else opts[idx - 1].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); $('#orgQ').focus(); }
  });

  $('#orgQ').addEventListener('input', () => { showAllOrgs = false; drawOrgs(); });
  $('#orgQ').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); const f = $('#orgList .opt'); if (f) f.click(); }
    else if (e.key === 'ArrowDown') { const f = $('#orgList .opt'); if (f) { e.preventDefault(); f.focus(); } }
  });

  function syncOrgHash() {
    if (S.view !== 'respond') return;
    const want = S.none ? '#respond' : '#' + S.org;
    if (location.hash !== want) {
      try { history.replaceState(null, '', want); } catch (err) {}
    }
  }

  function pickOrg(k, keep) {
    S.none = false;
    const c = curCase(), ex = k !== 'other' && store.cases.find(x => x.org === k);
    if (c && c.org === k && k !== 'other') { setOrg(k, keep); syncOrgHash(); return true; }
    if (ex) { openCase(ex.id); syncOrgHash(); return false; }
    if (c && !c.unknown) { newDraft(k); syncOrgHash(); return true; }
    setOrg(k, keep); syncOrgHash(); return true;
  }

  function drawBlank() { $('#v-respond').classList.toggle('blank', S.none); }

  function setOrg(k, keep) {
    S.org = k;
    const o = LIB.find(x => x.id === k);
    if (o && !keep && !S.none) S.leaked = new Set(o.leaked);
    if (S.none) S.leaked = new Set();
    if ($('#oEmail')) $('#oEmail').value = '';
    drawBlank();
    if (!keep && !loading && !curCase()) { S.asks = draftAsks(); drawAsks(); }
    $('#custom').classList.toggle('hide', k !== 'other');
    $('#missingEmailWrap').classList.toggle('hide', !(o && !o.email && !o.form));
    drawOrgs();
    drawLeaks();
    updateTitle();
    render();
  }

  function drawLeaks() {
    chips($('#leaks'), DATA.map(d => ({ k: d[0], l: d[1] })), k => S.leaked.has(k), k => { S.leaked.has(k) ? S.leaked.delete(k) : S.leaked.add(k); drawLeaks(); render(); });
  }
  function drawAsks() {
    chips($('#asks'), ASKS.map(a => ({ k: a[0], l: a[1], s: a[2] })), k => S.asks.has(k), k => { S.asks.has(k) ? S.asks.delete(k) : S.asks.add(k); drawAsks(); render(); });
  }

  function questions() {
    const o = org(), fields = DATA.filter(d => S.leaked.has(d[0])).map(d => d[2]), q = {};
    q.taken = `A copy of the personal data that was accessed or taken in the incident, field by field${fields.length ? ' (including ' + listJoin(fields) + ')' : ''}.`;
    q.acc = `Which of my ${o.short} accounts are covered, and as at what date the data${S.leaked.has('balances') ? ', including balances and holdings,' : ''} was taken.`;
    q.time = 'When the unauthorised access began, when it was discovered, and when it was contained.';
    q.how = 'How the access happened, including whether a third-party supplier, customer support tool, AI chatbot or other automated system was involved, what customer data that system could reach, and whether any of my data has since been found published or offered for sale.';
    q.full = 'A copy of all other personal data you hold about me, the purposes for which it is processed, who it has been shared with, and how long it will be kept.';
    q.flag = 'Confirmation that my account is flagged for extra checks against impersonation.';
    q.transfer = 'Written confirmation that no transfer out of any of my accounts will be released without first contacting me by phone on the number you already hold.';
    q.min = 'Which of my personal data you are not legally required to keep, and confirmation that it has been erased under Article 17.';
    q.source = 'Where you obtained my personal data, including the name of any organisation or person who supplied it and when, and the legal basis on which you have held and used it.';
    q.retain = `Why you still hold my personal data${me().c ? ' after my account closed in ' + me().c : ' after my account closed'}, the legal basis for keeping it, and how long you intend to keep it.`;
    q.comp = 'Your response to my reservation of the right to claim compensation under Article 82.';
    return q;
  }

  function letter() {
    const o = org(), y = me(), nd = parse(o.date), sent = parse(S.sent), dueDate = sent ? plusMonth(sent) : null, Q = questions();
    if (S.kind === 'minimise') {
      const opener = y.nv
        ? `To my knowledge I have never been a customer of ${o.name}. I am writing to exercise my rights under the ${o.law}.`
        : y.f
          ? `I am a former ${o.name} customer${y.c ? ', and closed my account in ' + y.c : ''}. I am writing to exercise my rights under the ${o.law}.`
          : `I am writing from the email address registered to my ${o.short} account to exercise my rights under the ${o.law}.`;
      const body = `Dear Data Protection Officer,\n\n${opener}\n\nName: ${y.n}\n${o.ref}: ${y.r}\n\nI want you to hold only the personal data about me that you genuinely need. Please:\n\n1. Tell me which categories of my personal data you are required by law to keep, naming the specific law or regulation for each (for example anti-money laundering or tax record-keeping rules), and the date each category will be deleted.\n\n2. Erase all other personal data you hold about me under Article 17, because it is no longer necessary for the purpose it was collected for. This includes marketing profiles, optional answers I gave (such as marital or employment status, unless a law requires them), call recordings, chat transcripts and any copies held by your suppliers.\n\n3. For data you must keep, limit access to the staff and systems that need it for that legal purpose, in line with the data minimisation and security principles in Articles 5 and 32. In particular, please confirm it is not accessible to AI chatbots, automated customer service tools or marketing systems.\n\n4. Stop using my data for direct marketing and any related profiling. Under Article 21(2) I object to this, and that right is absolute.\n\n5. Tell me which fields on your forms are optional, so I can withdraw optional information in future.\n\nPlease confirm within one month what you have erased, what you have kept and under which law, and how long you will keep it. I have deliberately not included my date of birth or ${idNo()} in this email. If you need to verify my identity, please contact me through ${y.f || y.nv ? 'this email address' : o.channel}.\n\nYours faithfully,\n${y.n}`;
      return { to: o.email, sub: `Data minimisation request - ${y.n} - ${o.ref} ${y.r}`, body };
    }
    if (S.kind === 'chase') {
      return {
        to: o.email,
        sub: `Overdue subject access request - ${y.n} - ${o.ref} ${y.r}`,
        body: `Dear Data Protection Officer,\n\nOn ${nice(sent)} I made a subject access request under Article 15 of the ${o.law}, ${y.nv ? 'as someone who has never been your customer' : y.f ? 'as a former ' + o.name + ' customer' : 'from the email address registered to my ' + o.short + ' account'}, about the data incident you told me about${nd ? ' on ' + nice(nd) : ''}.\n\nName: ${y.n}\n${o.ref}: ${y.r}\n\nThe one-month deadline for your response was ${nice(dueDate)}. I have not received a full response, and you have not told me of any extension.\n\nPlease send everything I asked for within 7 days. If I do not hear from you by then, I will complain to the ${o.reg}.\n\nYours faithfully,\n${y.n}`
      };
    }
    const q = ['taken', 'source', 'acc', 'time', 'how', 'retain', 'full'].filter(k => S.asks.has(k)).map(k => Q[k]);
    const notice = o.notice
      ? o.notice
      : nd || o.title
        ? `I received your email${nd ? ' of ' + nice(nd) : ''}${o.title ? `, "${o.title}"` : ''}, confirming that an unauthorised third party obtained customer data, including my own.`
        : 'I have been told that an unauthorised third party obtained customer data, including my own.';
    const opener = y.nv
      ? `To my knowledge I have never been a customer of ${o.name}, yet I have been told my personal data was involved in a security incident affecting you. I am writing to make a subject access request under Article 15 of the ${o.law}.`
      : y.f
        ? `I am a former ${o.name} customer${y.c ? ', and closed my account in ' + y.c : ''}. I am writing to make a subject access request under Article 15 of the ${o.law}.`
        : `I am writing from the email address registered to my ${o.short} account to make a subject access request under Article 15 of the ${o.law}.`;
    let body = `Dear Data Protection Officer,\n\n${opener}\n\nName: ${y.n}\n${o.ref}: ${y.r}${y.a ? '\nAccounts: ' + y.a : ''}\n\n${notice}\n\n`;
    if (q.length) body += 'Please provide:\n\n' + q.map((t, i) => `${i + 1}. ${t}`).join('\n\n') + '\n\n';
    body += `Please reply within one month, as the ${o.law} requires. I have deliberately not included my date of birth or ${idNo()} in this email. If you need anything further to verify my identity, please contact me through ${y.nv ? 'this email address, as I have no account with you' : y.f ? 'this email address, as I no longer have access to my online account' : o.channel}.`;
    if (S.asks.has('flag')) body += '\n\nPlease also confirm that my account is flagged for extra checks against impersonation, as I am now at higher risk of fraudsters contacting you pretending to be me.';
    if (S.asks.has('transfer')) body += '\n\nPlease also confirm in writing that no transfer out of any of my accounts, including to another provider, will be released without you first contacting me by phone on the number you already hold. If any accounts are linked to mine, such as family or joint accounts, please apply the same protection to them.';
    if (S.asks.has('min')) body += '\n\nPlease tell me which of my personal data you are not legally required to keep, and erase it under Article 17 of the ' + o.law + '.';
    if (y.nv) body += '\n\nAs I have no relationship with you, I object under Article 21(2) to any use of my data for direct marketing. Once you have answered this request, please erase my personal data under Article 17 and tell any organisation you shared it with to do the same.';
    if (S.asks.has('comp')) body += '\n\nI reserve my right to claim compensation under Article 82 of the ' + o.law + ' for any loss or distress caused by this incident, and I am keeping a record of the time and costs involved.';
    body += `\n\nYours faithfully,\n${y.n}`;
    return { to: o.email, sub: `Subject access request - ${y.n} - ${o.ref} ${y.r}`, body };
  }

  let L = {};
  function render() {
    const o = org();
    drawWhere();
    $('#refLabel').textContent = o.ref;
    $('#yAcc').placeholder = o.acc || 'e.g. current account, savings';
    $('#minNote').classList.toggle('hide', S.kind !== 'minimise');
    L = letter();
    const formOnly = !!o.form && !L.to;
    const mailHref = mailto(L.to, L.sub, L.body);

    $('#lTo').textContent = L.to || (formOnly ? 'Online privacy form (link below)' : 'add their privacy email in step 1');
    $('#lSub').textContent = L.sub;
    $('#lBody').textContent = L.body;

    const fn = $('#formNote');
    const fb = $('#formBtn');
    const rl = $('#regLink');
    if (rl) { rl.href = o.regUrl; rl.textContent = 'Complain to the ' + o.reg; }

    if (formOnly) {
      $('#sendHeading').textContent = 'Submit via their privacy form';
      $('#sendHint').textContent = 'This company handles data requests through an online portal rather than a public DPO email. Copy the letter below, paste it into their form, and keep a screenshot or confirmation email.';
      $('#sendTo').textContent = 'Form: ' + o.form;
      fn.classList.add('hide');
      fb.classList.remove('hide');
      fb.href = o.form;
      fb.textContent = 'Open ' + o.short + ' privacy form';
      $('#mail').classList.add('hide');
      $('#copySub').classList.add('hide');
      $('#copyTo').classList.add('hide');
      $('#emlBtn').classList.add('hide');
      $('#sendMsg').textContent = 'Copy the letter first, then paste it into their privacy form.';
    } else {
      $('#sendHeading').textContent = 'Send it from your own email';
      $('#sendHint').textContent = "Use the address registered with the company, so they know it's you.";
      $('#sendTo').textContent = L.to ? 'To: ' + L.to : "Add the company's privacy email in step 1";
      fb.classList.add('hide');
      $('#mail').classList.remove('hide');
      $('#copySub').classList.remove('hide');
      $('#copyTo').classList.remove('hide');
      $('#emlBtn').classList.remove('hide');
      $('#mail').href = mailHref;
      if (o.form) {
        fn.classList.remove('hide');
        fn.innerHTML = '';
        fn.append(o.name + ' also has an online data request form. The email keeps your own dated copy, so send that too. ');
        const a = document.createElement('a');
        a.href = o.form; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open their form';
        fn.append(a);
      } else {
        fn.classList.add('hide');
      }
      $('#sendMsg').textContent = mailHref.length > 1900
        ? 'This letter is quite long, and some email apps shorten long mailto links. If yours cuts it off, use "Download email draft" or "Copy letter" instead.'
        : 'If the email button does nothing, download the draft or copy the parts into a new email.';
    }

    deadline();
    todo();
    persistCase();
    if (!store.cur) drawCases();
    if ($('#remember').checked) {
      store.me = { n: $('#yName').value, r: $('#yRef').value, a: $('#yAcc').value, f: $('#former').checked, nv: $('#never').checked, c: $('#yClosed').value };
      save();
    }
  }

  function deadline() {
    const s = parse($('#sent').value) || today(), d = plusMonth(s), t = today();
    const left = Math.round((d - t) / 864e5), total = Math.round((d - s) / 864e5) || 1;
    $('#due').textContent = nice(d);
    const sm = document.createElement('small');
    sm.textContent = left > 0
      ? `${left} day${left === 1 ? '' : 's'} to go. Set a reminder and let the calendar do the remembering.`
      : left === 0
        ? 'Today is the deadline.'
        : `Overdue by ${-left} day${left === -1 ? '' : 's'}. Switch to the Chaser letter above.`;
    $('#due').append(sm);
    $('#bar').value = Math.min(100, Math.max(3, Math.round((1 - left / total) * 100)));
    const f = x => x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate());
    const n = new Date(d); n.setDate(n.getDate() + 1);
    $('#gcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Data request: reply due') + '&dates=' + f(d) + '/' + f(n) + '&details=' + encodeURIComponent('If no full reply, send the chaser letter from Redress.');
  }

  const fmt = x => x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate());
  function cal(evs) {
    const ev = ([date, title, desc]) => {
      const n = new Date(date); n.setDate(n.getDate() + 1);
      return ['BEGIN:VEVENT', 'UID:' + (crypto.randomUUID ? crypto.randomUUID() : Date.now() + Math.random()) + '@redress', 'DTSTAMP:' + fmt(today()) + 'T090000Z', 'DTSTART;VALUE=DATE:' + fmt(date), 'DTEND;VALUE=DATE:' + fmt(n), 'SUMMARY:' + title, 'DESCRIPTION:' + desc, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT'].join('\r\n');
    };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Redress//EN', ...evs.map(ev), 'END:VCALENDAR'].join('\r\n');
  }
  const shift = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

  async function saveFile(filename, data, type, msgEl) {
    try {
      const url = URL.createObjectURL(new Blob([data], { type }));
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      return true;
    } catch (e) {
      if (msgEl) msgEl.textContent = 'The download was blocked here. Use the copy option instead.';
      return false;
    }
  }
  const msgOf = el => el.closest('.send,.step,section,.band,.view').querySelector('.msg');

  $('#ics').addEventListener('click', e => {
    const s = parse($('#sent').value) || today(), d = plusMonth(s), o = org();
    saveFile('redress-reminders.ics', cal([
      [shift(d, -3), 'Check for a reply from ' + o.short, 'Their subject access deadline is in 3 days.'],
      [d, 'Reply due from ' + o.short, 'No full reply? Open Redress and send the Chaser letter.'],
      [shift(d, 8), 'Chaser follow-up: ' + o.short, 'Still nothing? Complain to the ' + o.reg + ' at ' + o.regUrl]
    ]), 'text/calendar', msgOf(e.target));
  });

  $('#emlBtn').addEventListener('click', e => {
    const slug = (S.org || 'letter').replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
    saveFile(`redress-${slug}-${S.kind}.eml`, buildEml(L.to, L.sub, L.body), 'message/rfc822', msgOf(e.target)).then(ok => {
      if (ok) msgOf(e.target).textContent = 'Email draft downloaded. Double-click the .eml file to open it in your email app.';
    });
  });

  $('#printBtn').addEventListener('click', () => window.print());
  $('#fPrintBtn').addEventListener('click', () => window.print());

  /* Checklist keyed by case ID when open, falling back to legacy org key */
  /* Library companies keep the v15 key (org id + item) so ticks survive saving a draft and a rollback.
     Saved "Another company" cases get their own key, so two of them no longer share ticks. */
  const ckKey = k => (S.org === 'other' && store.cur ? store.cur + ':' : S.org) + k;
  const isTicked = k => {
    const ck = store.ck || {};
    const key = ckKey(k);
    if (key in ck) return !!ck[key];
    return !!ck[S.org + k];
  };

  function todo() {
    const o = org(), k = S.leaked, items = [];
    items.push(['scam', 'Treat every call or email "from ' + o.short + '" as a scam', `Hang up, don't click links, and call them back on the number on their website${o.phone ? ' (' + o.phone + ')' : ''}. Scammers may quote real details to sound genuine, and may also pose as your bank or ${isEU() ? 'tax office' : 'HMRC'}.${o.never ? ' ' + o.never : ''}`]);
    if (!isEU()) items.push(['159', 'Bank calling? Hang up and dial 159', '159 connects you safely to almost every UK bank. Use a different phone if you can, as scammers can keep a line open after you hang up.']);
    items.push(['activity', 'Check the account for strange activity', 'Look for logins you do not recognise, a changed email, phone number or address, and messages you did not send.']);
    items.push(['report', 'Know where to report fraud', isEU() ? 'Lost money? Call your bank first, then report it to the police. Most police services let you report online fraud on their website.' : 'Lost money? Call your bank first. Then report it to Report Fraud on 0300 123 2040 or at reportfraud.police.uk, or to Police Scotland on 101 if you live in Scotland.']);
    items.push(['nodl', 'Do not go looking for the leaked files', 'Fake copies of breach data and sites claiming to show "your leaked details" often carry malware. Use Have I Been Pwned instead.']);
    if (k.has('balances')) items.push(['bal', 'Expect them to know your balance', 'Someone quoting your holdings proves nothing. It is exactly what was stolen.']);
    if (!isEU() && (k.has('ni') || k.has('dob') || k.has('id'))) items.push(['cifas', 'Register with Cifas Protective Registration', 'Flags your identity so lenders double-check new applications. About £30 for two years at cifas.org.uk.']);
    items.push(['credit', isEU() ? 'Check your bank statements' : 'Check your bank statements and credit reports', isEU() ? 'Look for payments, direct debits or new accounts you do not recognise. If your country keeps a credit register, you can usually ask for your own record free of charge.' : 'Look for payments, searches or accounts you do not recognise. Statutory credit reports from Experian, TransUnion and Equifax are free.']);
    if (k.has('handle')) items.push(['handle', 'Assume your aliases are now linked to you', 'Anyone holding this data can connect your usernames and character or alias names to each other and to your email, and sometimes to your real name. Check what each one has said or done in public, retire any you need kept separate, and report harassment or threats to expose you to the platform.']);
    if (o.extra) items.push(['extra', o.extra.t, o.extra.d]);
    items.push(['2fa', 'Turn on two-factor authentication', "On this account first, then your email and bank. Use a passkey where offered, and if you reused this account's password anywhere, change it there too."]);
    if (k.has('pw')) items.push(['pw', 'Change your password everywhere you reused it', 'Start with email and banking. A password manager makes this painless.']);
    if (k.has('bank')) items.push(['bank', 'Tell your bank', 'Ask them to watch for new payees and direct debits, and check statements weekly for a while.']);
    items.push(['sweep', 'Run the broker sweep', "Cut off the lists that let criminals join your leaked data to your address. It's in the Broker sweep tab."]);
    items.push(['prevent', 'Make the next breach hurt less', "Aliases, a password manager and more, matched to what leaked. It's in the Prevent tab, adapted from the Bitcoin Policy UK Privacy Toolkit."]);
    items.push(['family', 'Warn the people around you', "Especially older relatives. Agree a simple rule: never act on a call you didn't make."]);
    items.push(['log', 'Start your time and cost log', "Calls, fees, hours spent. It's in the Case file tab, and you may be able to claim them back."]);
    const done = items.filter(i => isTicked(i[0])).length;
    $('#prog').textContent = `${done} of ${items.length} done. Ticks are saved on this device only.`;
    $('#todo').innerHTML = items.map(i => {
      const checked = isTicked(i[0]);
      return `<label class="item${checked ? ' done' : ''}"><input type="checkbox" data-k="${i[0]}"${checked ? ' checked' : ''}><div><b>${esc(i[1])}</b><span>${esc(i[2])}</span></div></label>`;
    }).join('');
  }
  $('#todo').addEventListener('change', e => {
    const k = e.target.dataset.k;
    if (!k) return;
    store.ck = store.ck || {};
    store.ck[ckKey(k)] = e.target.checked;
    save();
    todo();
  });

  /* Pasted breach email detector (clause-aware negation, multi-format dates, ranked org match) */
  const negative = /\bno evidence\b|\bnot\b|\bnever\b|\bwasn't\b|\bweren't\b|\bnone\b|\bno\s+(?:payment|card|bank|password|financial|other)\b/i;
  const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

  function extractDate(t) {
    let m = t.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})\b/i);
    if (m) return m[3] + '-' + pad(MONTHS.indexOf(m[2].toLowerCase()) + 1) + '-' + pad(+m[1]);
    m = t.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/i);
    if (m) return m[3] + '-' + pad(MONTHS.indexOf(m[1].toLowerCase()) + 1) + '-' + pad(+m[2]);
    m = t.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
    if (m) return m[1] + '-' + m[2] + '-' + m[3];
    m = t.match(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/);
    if (m && +m[2] <= 12 && +m[1] <= 31) return m[3] + '-' + pad(+m[2]) + '-' + pad(+m[1]);
    return '';
  }

  function matchOrgInText(t) {
    let best = null, bestLen = 0;
    for (const x of LIB) {
      try {
        const m = t.match(new RegExp(x.match, 'i'));
        if (m && m[0].length > bestLen) { best = x; bestLen = m[0].length; }
      } catch (e) {}
    }
    return best;
  }

  $('#detect').addEventListener('click', () => {
    const t = $('#pasteText').value;
    if (!t.trim()) { $('#found').textContent = 'Paste the email text first.'; return; }
    const clauses = t
      .split(/(?<=[.!?\n])\s+/)
      .flatMap(s => s.split(/\b(?:but|however|although|though|while|whereas)\b|[;]/i))
      .filter(c => c.trim() && !negative.test(c));
    const hits = new Set();
    DATA.forEach(d => { if (clauses.some(c => d[3].test(c))) hits.add(d[0]); });
    const o = matchOrgInText(t);
    if (!pickOrg(o ? o.id : 'other', true)) {
      drawLeaks(); render();
      $('#found').textContent = 'You already have a case for ' + o.name + ', so it is open now.';
      return;
    }
    if (hits.size) S.leaked = hits;
    else if (o && !S.leaked.size) S.leaked = new Set(o.leaked);
    const dt = extractDate(t);
    if (dt && S.org === 'other') $('#cDate').value = dt;
    const ti = t.match(/["“]([^"”]{8,80})["”]/);
    if (ti && S.org === 'other' && !$('#cTitle').value) $('#cTitle').value = ti[1];
    drawLeaks(); render();
    $('#found').textContent = (o ? 'Recognised ' + o.name + '. ' : 'Company not in the library yet, so check step 1. ')
      + (hits.size ? 'Found ' + hits.size + ' kinds of data taken. Negative statements like "not affected" were ignored.' : 'No data types spotted, so tick them in step 2.');
  });

  function setKind(k) {
    S.kind = k;
    $$('.tab').forEach(x => x.setAttribute('aria-selected', x.dataset.k === k));
  }
  $$('.tab').forEach(b => b.addEventListener('click', () => { setKind(b.dataset.k); render(); }));
  bindTablist($('#letterTabs'), b => { setKind(b.dataset.k); render(); });

  function copy(text, el, m) {
    const done = () => { if (el) el.textContent = m; };
    const fb = () => {
      const a = document.createElement('textarea');
      a.value = text;
      document.body.append(a);
      a.select();
      try { document.execCommand('copy'); done(); }
      catch (e) { if (el) el.textContent = 'Copy blocked here. Press and hold the text to select it.'; }
      a.remove();
    };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fb);
    else fb();
  }

  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.copy;
    copy(k === 'body' ? L.body : k === 'sub' ? L.sub : (L.to || ''), msgOf(b), k === 'body' ? 'Letter copied. Paste it into a new email or form.' : k === 'sub' ? 'Subject copied.' : 'Address copied.');
  }));

  let shareTimer = null;
  $('#share').addEventListener('click', () => {
    const btn = $('#share');
    copy(location.href.split('#')[0] + (S.none ? '' : '#' + S.org), null, '');
    btn.textContent = 'Link copied';
    clearTimeout(shareTimer);
    shareTimer = setTimeout(() => { btn.textContent = 'Copy link to this breach kit'; }, 3000);
  });

  /* Decoder */
  function decode() {
    const t = $('#reply').value;
    if (!t.trim()) return;
    const asked = ASKS.filter(a => S.asks.has(a[0]));
    S.dec = { res: Object.fromEntries(asked.map(a => [a[0], a[4].test(t) ? 'yes' : 'no'])), flags: [] };
    if (/extend|extension|further two months|additional two months|complex/i.test(t)) S.dec.flags.push('They mention an extension. That is only lawful if the request is complex or numerous, and they must say why. The latest possible date is three months from your request.');
    if (/manifestly unfounded|excessive|unable to (provide|comply)|refus|exempt/i.test(t)) S.dec.flags.push('They seem to refuse or rely on an exemption. They must name it and tell you about your right to complain to the ' + org().reg + '. Ask which exemption, in writing.');
    if (/verify your identity|proof of (identity|address)|identification|passport|driving licen/i.test(t)) S.dec.flags.push('They want ID. Only send it through their secure account messaging, never by plain email, and redact anything they do not need.');
    if (/fee|charge/i.test(t)) S.dec.flags.push('They mention a fee. Subject access requests are free unless manifestly unfounded or excessive.');
    drawDec();
    const c = curCase();
    if (c && (c.status === 'draft' || c.status === 'sent')) c.status = 'replied';
    persistCase();
    drawCases();
  }

  function drawDec() {
    if (!S.dec) { $('#decOut').classList.add('hide'); follow(); return; }
    const asked = ASKS.filter(a => a[0] in S.dec.res), yes = asked.filter(a => S.dec.res[a[0]] === 'yes').length;
    $('#decOut').classList.remove('hide');
    $('#decScore').textContent = `${yes} of ${asked.length} answered`;
    $('#decRes').innerHTML = asked.map(a => `<button type="button" class="ans" data-k="${a[0]}" data-s="${S.dec.res[a[0]]}"><span class="st">${S.dec.res[a[0]] === 'yes' ? 'Answered' : 'Missing'}</span><span><b>${esc(a[1])}</b><br><span class="note note-flush">${esc(a[2])}</span></span></button>`).join('');
    $('#decFlags').innerHTML = S.dec.flags.map(f => `<div class="flag">${esc(f)}</div>`).join('');
    follow();
  }

  $('#decode').addEventListener('click', decode);
  $('#decRes').addEventListener('click', e => {
    const b = e.target.closest('.ans');
    if (!b) return;
    S.dec.res[b.dataset.k] = S.dec.res[b.dataset.k] === 'yes' ? 'no' : 'yes';
    drawDec();
    persistCase();
  });
  $('#reply').addEventListener('input', persistCase);
  $('#decCase').addEventListener('change', e => { const v = e.target.value; if (v) openCase(v); else newDraft(); });

  let F = null;
  function follow() {
    const o = org(), y = me();
    $('#fTo').textContent = o.email || (o.form ? 'Online privacy form' : 'their privacy email');
    if (!S.dec) {
      F = null;
      $('#fSub').textContent = '';
      $('#fBody').textContent = 'Your follow-up letter appears here once you check their reply. It lists only the questions they dodged.';
      $('#fSend').classList.add('hide');
      return;
    }
    const Q = questions(), miss = Object.keys(S.dec.res).filter(k => S.dec.res[k] === 'no');
    const sent = parse(S.sent), dueDate = sent ? plusMonth(sent) : null;
    if (!miss.length) {
      F = null;
      $('#fSub').textContent = 'Nothing to chase';
      $('#fBody').textContent = 'They appear to have answered everything you asked. Read their reply carefully, keep a copy in your case file, and tap any line on the left to flip it if anything is still outstanding.';
      $('#fSend').classList.add('hide');
      return;
    }
    const sub = `Incomplete response to my subject access request - ${y.n} - ${o.ref} ${y.r}`;
    const body = `Dear Data Protection Officer,\n\nThank you for your reply to my subject access request of ${nice(sent)}.\n\nName: ${y.n}\n${o.ref}: ${y.r}\n\nYour response does not yet cover the following:\n\n${miss.map((k, i) => `${i + 1}. ${Q[k]}`).join('\n\n')}\n\nUnder Article 15 of the ${o.law} this information was due by ${nice(dueDate)}. Please provide it within 14 days, or tell me which exemption you are relying on to withhold it. Otherwise I will complain to the ${o.reg}.\n\nYours faithfully,\n${y.n}`;
    F = { to: o.email, sub, body };
    $('#fSub').textContent = sub;
    $('#fBody').textContent = body;
    $('#fMail').href = mailto(o.email, sub, body);
    $('#fMail').classList.toggle('hide', !o.email);
    $('#fEmlBtn').classList.toggle('hide', !o.email);
    $('#fSend').classList.remove('hide');
  }

  $$('[data-fcopy]').forEach(b => b.addEventListener('click', () => {
    if (F) copy(b.dataset.fcopy === 'body' ? F.body : F.sub, msgOf(b), 'Copied.');
  }));
  $('#fEmlBtn').addEventListener('click', e => {
    if (!F) return;
    const slug = (S.org || 'followup').replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
    saveFile(`redress-${slug}-followup.eml`, buildEml(F.to, F.sub, F.body), 'message/rfc822', msgOf(e.target)).then(ok => {
      if (ok) msgOf(e.target).textContent = 'Follow-up email draft downloaded.';
    });
  });

  /* Broker sweep */
  function brokerLetter(b) {
    const n = $('#sName').value.trim() || '[Your full name]';
    const a = $('#sAddr').value.trim() || '[Your current address]';
    const p = $('#sPrev').value.trim(), e = $('#sEmail').value.trim();
    const sub = `Objection to direct marketing and erasure request - ${n}`;
    const body = `Dear Data Protection Officer,\n\nI am writing to exercise my rights under the UK GDPR and, where it applies, the EU GDPR.\n\nName: ${n}\nCurrent address: ${a.replace(/\n/g, ', ')}${p ? '\nPrevious addresses: ' + p.replace(/\n/g, '; ') : ''}${e ? '\nEmail: ' + e : ''}\n\n1. Under Article 21(2), I object to the processing of my personal data for direct marketing, including any profiling related to it. This right is absolute.\n\n2. Under Article 17(1)(c), please erase all personal data you hold about me for marketing purposes${b.cra ? '. I understand you may lawfully keep credit reference data, and this request covers your marketing and data services only' : ', including any data published or sold to third parties'}. Please keep only the minimum needed to suppress my details in future.\n\n3. Under Article 19, please tell every organisation you have disclosed my data to about this erasure, and give me a list of them.\n\nPlease confirm within one month that you have done this. I have not included my date of birth, as it should not be needed to find my record.\n\nYours faithfully,\n${n}`;
    return { to: b.email, sub, body };
  }

  function drawBrokers() {
    $('#euSweepNote').classList.toggle('hide', !isEU());
    const sw = store.sweep || {}, done = BROKERS.filter(b => sw[b.id]).length;
    $('#sProg').textContent = `${done} of ${BROKERS.length} sent. Each one has a month to confirm.`;
    $('#brokers').innerHTML = BROKERS.map(b => {
      const l = brokerLetter(b);
      return `<div class="bk${sw[b.id] ? ' sent' : ''}"><h3>${esc(b.name)}<span class="tag">${sw[b.id] ? 'Sent ' + esc(nice(parse(sw[b.id]))) : esc(b.kind)}</span></h3><div class="em">${esc(b.email)}</div>${b.form ? `<div class="what">Faster: use their <a href="${b.form}" target="_blank" rel="noopener">online opt-out form</a>, then still send the letter for a paper trail.</div>` : ''}<div class="row row-tight"><a class="btn pri" href="${esc(mailto(l.to, l.sub, l.body))}">Email it</a><button class="btn" type="button" data-bc="${b.id}">Copy letter</button><button class="btn" type="button" data-bs="${b.id}">${sw[b.id] ? 'Undo' : 'Mark sent'}</button></div></div>`;
    }).join('');
  }

  $('#brokers').addEventListener('click', e => {
    const c = e.target.closest('[data-bc]'), s = e.target.closest('[data-bs]');
    if (c) {
      const b = BROKERS.find(x => x.id === c.dataset.bc), l = brokerLetter(b);
      copy(`To: ${l.to}\nSubject: ${l.sub}\n\n${l.body}`, msgOf(c), 'Copied ' + b.name + ' letter with address and subject.');
    }
    if (s) {
      store.sweep = store.sweep || {};
      const id = s.dataset.bs;
      store.sweep[id] ? delete store.sweep[id] : (store.sweep[id] = iso(today()));
      save();
      drawBrokers();
    }
  });
  ['#sName', '#sAddr', '#sPrev', '#sEmail'].forEach(s => $(s).addEventListener('input', () => {
    drawBrokers();
    if ($('#sRemember').checked) {
      store.sw = { n: $('#sName').value, a: $('#sAddr').value, p: $('#sPrev').value, e: $('#sEmail').value };
      save();
    }
  }));
  $('#sRemember').addEventListener('change', e => {
    if (e.target.checked) store.sw = { n: $('#sName').value, a: $('#sAddr').value, p: $('#sPrev').value, e: $('#sEmail').value };
    else delete store.sw;
    save();
  });
  $('#resweep').addEventListener('click', e => {
    const d = today(); d.setMonth(d.getMonth() + 3);
    saveFile('redress-resweep.ics', cal([[d, 'Redress: re-sweep data brokers', 'Brokers re-buy data. Open Redress and send the sweep again.']]), 'text/calendar', msgOf(e.target));
  });

  /* Prevent: adapted from the Bitcoin Policy UK Privacy Toolkit (April 2026), used with permission */
  const LV = [
    ['casual', 'Casual', 'About 10 minutes'],
    ['aware', 'Aware', 'An afternoon'],
    ['serious', 'Serious', 'A weekend'],
    ['committed', 'Committed', 'Ongoing']
  ];
  const L2 = (n, u) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`;
  const PV = [
    ['casual', 'hibp', 'Check where else you have leaked', 'Look up your email on Have I Been Pwned. Every breach it lists is another company worth a Redress request.', [['Have I Been Pwned', 'https://haveibeenpwned.com']], ['contact']],
    ['casual', 'pw1', 'Stop reusing passwords and turn on 2FA', 'One leaked password should never open a second door. Use two-factor authentication everywhere it is offered.', [], ['pw', 'contact']],
    ['casual', 'phone', 'Tighten your phone settings', 'Turn off location services you do not need, skip face recognition, and think twice about what goes into iCloud. Cover your laptop camera when not in use.', [], []],
    ['casual', 'browse', 'Switch browser and search engine', 'A privacy browser with DuckDuckGo as default search cuts most everyday tracking in two minutes.', [['Brave', 'https://brave.com'], ['Opera', 'https://www.opera.com'], ['DuckDuckGo', 'https://duckduckgo.com']], []],
    ['casual', 'removal', 'Get off the data broker lists', 'Use the Broker sweep tab to do it yourself for free, or pay a removal service to repeat it for you.', [['DeleteMe', 'https://joindeleteme.com'], ['Incogni', 'https://incogni.com']], ['address', 'name']],
    ['casual', 'cash', 'Use cash for everyday purchases', 'Every card payment adds to a profile. Cash leaves nothing to leak.', [], []],
    ['aware', 'pm', 'Use a password manager', 'Generates a unique password for every account and remembers them, so a leak stays contained.', [['Proton Pass', 'https://proton.me/pass']], ['pw']],
    ['aware', 'mail', 'Move to private email', 'End-to-end encrypted email that is not scanned for advertising. The free plans are generous.', [['Proton Mail', 'https://proton.me/mail'], ['Tuta', 'https://tuta.com']], ['contact']],
    ['aware', 'alias', 'Give every service its own email alias', 'Your leaked email is now on scam lists. Aliases mean the next leak is traceable to exactly who lost it, and you can switch it off.', [['SimpleLogin', 'https://simplelogin.io'], ['DuckDuckGo Email Protection', 'https://duckduckgo.com/email']], ['contact', 'handle']],
    ['aware', 'signal', 'Move calls and messages to Signal', 'End-to-end encrypted by default, and it shows you who is really calling.', [['Signal', 'https://signal.org']], ['contact']],
    ['aware', 'vpn', 'Use a VPN', 'Hides your browsing from your internet provider and public Wi-Fi. Mullvad needs no email to sign up.', [['Mullvad', 'https://mullvad.net'], ['Proton VPN', 'https://protonvpn.com']], []],
    ['aware', 'pseud', 'Real name for banks and government only', 'Use a pseudonym everywhere else, and a parcel locker instead of your home address for deliveries. Regulated accounts must stay accurate.', [], ['name', 'address', 'handle']],
    ['serious', 'graphene', 'De-Google your phone', 'GrapheneOS on a Pixel, with a SIM not tied to your identity: cash pay-as-you-go, or an eSIM paid in bitcoin.', [['GrapheneOS', 'https://grapheneos.org'], ['Silent Link', 'https://silent.link']], ['contact']],
    ['serious', 'tor', 'Use Tor for sensitive browsing', 'Routes traffic through several relays so no single point sees who you are and what you visit.', [['Tor Browser', 'https://www.torproject.org']], []],
    ['serious', 'door', 'Take your name off your doorbell', 'A small step that makes your address harder to match to the name in a leak.', [], ['address', 'name']],
    ['serious', 'nostr', 'Move social media to Nostr', 'No company holds your account, so none can leak it or delete it.', [['Nostr', 'https://nostr.com']], []],
    ['serious', 'ln', 'Pay with Lightning and gift cards', 'Bitcoin over Lightning, or gift cards bought with it, keeps your card details out of more databases.', [['Phoenix', 'https://phoenix.acinq.co'], ['Bitrefill', 'https://www.bitrefill.com']], ['bank']],
    ['committed', 'linux', 'Switch your computer to Linux', 'Linux Mint is the friendliest start, and it does not phone home.', [['Linux Mint', 'https://linuxmint.com']], []],
    ['committed', 'server', 'Run your own home server', 'Host your own email, storage and more, so there is no third party to breach.', [['Umbrel', 'https://umbrel.com'], ['Start9', 'https://start9.com']], []],
    ['committed', 'ai', 'Run AI locally', 'Ask questions without sending them to anyone.', [['Ollama', 'https://ollama.com']], []],
    ['committed', 'mesh', 'Keep a way to talk without the internet', 'Bluetooth mesh messaging for when networks are down or watched.', [['Briar', 'https://briarproject.org'], ['Bitchat', 'https://bitchat.free']], []],
    ['committed', 'p2p', 'Buy bitcoin peer to peer', 'No exchange account, so no KYC data to leak.', [['Vexl', 'https://vexl.it'], ['Bisq', 'https://bisq.network'], ['Peach', 'https://peachbitcoin.com'], ['HodlHodl', 'https://hodlhodl.com']], ['id', 'bank']]
  ];
  const LEAKNAME = { contact: 'contact details', pw: 'passwords', address: 'address', name: 'name', bank: 'bank details', id: 'ID', handle: 'usernames' };

  function drawPrevent() {
    const lv = store.lvl || 'casual', idx = Math.max(0, LV.findIndex(l => l[0] === lv)), pv = store.pv || {};
    $('#levels').innerHTML = LV.map(l => `<button type="button" class="lvb" data-l="${l[0]}" aria-pressed="${l[0] === lv}"><b><span class="sw sw-${l[0]}"></span>${l[1]}</b><small>${l[2]}</small></button>`).join('');
    const shown = PV.filter(x => LV.findIndex(l => l[0] === x[0]) <= idx), done = shown.filter(x => pv[x[1]]).length;
    $('#pvProg').textContent = `${done} of ${shown.length} done at ${LV[idx][1]} level. Ticks are saved on this device only.`;
    $('#pvList').innerHTML = LV.slice(0, idx + 1).map(l => `<div class="grp"><h3><span class="sw sw-${l[0]}"></span>${l[1]} <span class="tag">${l[2]}</span></h3><div class="list">`
      + PV.filter(x => x[0] === l[0]).map(x => {
        const hitKey = x[5].find(k => S.leaked.has(k));
        return `<label class="item${pv[x[1]] ? ' done' : ''}"><input type="checkbox" data-p="${x[1]}"${pv[x[1]] ? ' checked' : ''}><div><b>${esc(x[2])}</b><span>${esc(x[3])}</span>${x[4].length ? `<div class="tools">${x[4].map(t => L2(esc(t[0]), t[1])).join('')}</div>` : ''}${hitKey ? `<span class="because">Your ${LEAKNAME[hitKey]} leaked</span>` : ''}</div></label>`;
      }).join('') + '</div></div>').join('');
  }
  $('#levels').addEventListener('click', e => { const b = e.target.closest('.lvb'); if (b) { store.lvl = b.dataset.l; save(); drawPrevent(); } });
  $('#pvList').addEventListener('change', e => { const k = e.target.dataset.p; if (!k) return; store.pv = store.pv || {}; store.pv[k] = e.target.checked; save(); drawPrevent(); });

  /* Time and cost log */
  let logF = 'all', lgSel = null;
  function drawLog() {
    const sym = curSym();
    $('#costLabel').textContent = 'Cost ' + sym;
    const all = store.log || [], cs = store.cases, has = cs.length > 0;
    const nm = id => { const c = cs.find(x => x.id === id); return c ? caseName(c) : 'Not linked'; };
    $('#lgCaseWrap').classList.toggle('hide', !has);
    if (has) {
      if (!cs.some(c => c.id === lgSel) && lgSel !== '') lgSel = store.cur && cs.some(c => c.id === store.cur) ? store.cur : cs[0].id;
      $('#lgCase').innerHTML = cs.map(c => `<option value="${esc(c.id)}">${esc(caseName(c))}</option>`).join('') + '<option value="">Not linked to a case</option>';
      $('#lgCase').value = lgSel;
    }
    const loose = all.some(x => !cs.some(c => c.id === x.cs));
    const opts = [['all', 'All cases'], ...cs.filter(c => all.some(x => x.cs === c.id)).map(c => [c.id, caseName(c)]), ...(loose && has ? [['none', 'Not linked']] : [])];
    if (!opts.some(o => o[0] === logF)) logF = 'all';
    $('#logFilter').classList.toggle('hide', opts.length < 3);
    chips($('#logFilter'), opts.map(o => ({ k: o[0], l: o[1] })), k => k === logF, k => { logF = k; drawLog(); });
    const rows = all.map((x, i) => [x, i]).filter(([x]) => logF === 'all' || (logF === 'none' ? !cs.some(c => c.id === x.cs) : x.cs === logF));
    let m = 0, c = 0;
    rows.forEach(([x]) => { m += +x.m || 0; c += +x.c || 0; });
    $('#tMin').textContent = m >= 60 ? (Math.floor(m / 60) + 'h ' + (m % 60) + 'm') : m + 'm';
    $('#tCost').textContent = sym + c.toFixed(2);
    $('#tN').textContent = rows.length;
    $('#logHead').innerHTML = '<tr><th>Date</th><th>What</th><th class="num">Time</th><th class="num">Cost</th><th></th></tr>';
    $('#logBody').innerHTML = rows.length
      ? rows.map(([x, i]) => `<tr><td class="dt">${esc(nice(parse(x.d)))}</td><td>${has ? `<small class="note log-case">${esc(nm(x.cs))}</small>` : ''}${esc(x.w)}</td><td class="num">${x.m ? esc(x.m) + 'm' : ''}</td><td class="num">${x.c ? sym + (+x.c).toFixed(2) : ''}</td><td><button type="button" data-del="${i}" aria-label="Delete entry">Remove</button></td></tr>`).join('')
      : '<tr><td colspan="5" class="note">No entries yet. Start with the time you have already spent on this.</td></tr>';
  }
  $('#lgCase').addEventListener('change', e => { lgSel = e.target.value; });
  $('#logForm').addEventListener('submit', e => {
    e.preventDefault();
    const w = $('#lgWhat').value.trim();
    if (!w) return;
    store.log = store.log || [];
    const en = { d: $('#lgDate').value || iso(today()), w, m: $('#lgMin').value, c: $('#lgCost').value };
    if (store.cases.length && $('#lgCase').value) en.cs = $('#lgCase').value;
    store.log.push(en);
    store.log.sort((a, b) => a.d < b.d ? -1 : 1);
    save();
    $('#lgWhat').value = $('#lgMin').value = $('#lgCost').value = '';
    drawLog();
  });
  $('#logBody').addEventListener('click', e => {
    const b = e.target.closest('[data-del]');
    if (b) { store.log.splice(+b.dataset.del, 1); save(); drawLog(); }
  });

  /* Passphrase show/hide toggles */
  $$('[data-toggle-pass]').forEach(btn => btn.addEventListener('click', () => {
    const inp = document.getElementById(btn.dataset.togglePass);
    if (!inp) return;
    const showing = inp.type === 'text';
    inp.type = showing ? 'password' : 'text';
    btn.textContent = showing ? 'Show' : 'Hide';
  }));

  /* Encrypted case file */
  const b64 = u => { let s = ''; u.forEach(x => { s += String.fromCharCode(x); }); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function deriveKey(pass, salt) {
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  function snapshot() { persistCase(); return { ...snap1(), v: 2, store: JSON.parse(JSON.stringify(store)) }; }
  function snap1() {
    return {
      app: 'redress', v: 1, saved: new Date().toISOString(), org: S.org,
      custom: { n: $('#cName').value, e: $('#cEmail').value, r: $('#cRef').value, d: $('#cDate').value, t: $('#cTitle').value },
      leaked: [...S.leaked], asks: [...S.asks], sent: $('#sent').value,
      me: { n: $('#yName').value, r: $('#yRef').value, a: $('#yAcc').value, f: $('#former').checked, nv: $('#never').checked, c: $('#yClosed').value },
      reply: $('#reply').value, dec: S.dec,
      sw: { n: $('#sName').value, a: $('#sAddr').value, p: $('#sPrev').value, e: $('#sEmail').value },
      sweep: store.sweep || {}, ck: store.ck || {}, log: store.log || [], lvl: store.lvl || 'casual', pv: store.pv || {}
    };
  }
  async function encrypt(pass) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const k = await deriveKey(pass, salt);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(snapshot()))));
    return JSON.stringify({ redress: 1, kdf: 'PBKDF2-SHA256-600000', cipher: 'AES-256-GCM', salt: b64(salt), iv: b64(iv), ct: b64(ct) });
  }
  async function decrypt(txt, pass) {
    const j = JSON.parse(txt), k = await deriveKey(pass, unb64(j.salt));
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(j.iv) }, k, unb64(j.ct))));
  }

  function caseFromV1(d) {
    const m = d.me || {}, day = (d.saved || '').slice(0, 10);
    return { id: uid(), org: d.org || 'other', custom: { ...blankCustom(), ...(d.custom || {}) }, leaked: d.leaked || null, asks: d.asks || null, kind: 'first', sent: d.sent || '', status: d.dec ? 'replied' : (d.sent && day && d.sent < day ? 'sent' : 'draft'), n: m.n || '', ref: m.r || '', acc: m.a || '', f: !!m.f, nv: !!m.nv, c: m.c || '', reply: d.reply || '', dec: d.dec || null, created: iso(today()) };
  }

  function mergeIn(inc) {
    const map = {}, cn = c => (c.custom && c.custom.n || '').trim().toLowerCase();
    persistCase();
    (inc.cases || []).forEach(ic => {
      const ex = store.cases.find(c => c.id === ic.id) || store.cases.find(c => c.org === ic.org && (c.org !== 'other' || cn(c) === cn(ic)));
      if (ex) {
        Object.keys(ic).forEach(k => { const v = ic[k]; if (k === 'id' || v === '' || v == null || (Array.isArray(v) && !v.length)) return; ex[k] = v; });
        if (ex.org !== 'other' || cn(ex)) ex.unknown = 0;
        map[ic.id] = ex.id;
      } else {
        store.cases.push({ ...ic });
        map[ic.id] = ic.id;
      }
    });
    store.log = store.log || [];
    const key = x => [x.d, x.w, x.m, x.c].join('|'), seen = new Set(store.log.map(key));
    (inc.log || []).forEach(x => {
      const y = { ...x };
      if (y.cs && map[y.cs]) y.cs = map[y.cs];
      const k = key(y);
      if (!seen.has(k)) { seen.add(k); store.log.push(y); }
    });
    store.log.sort((a, b) => a.d < b.d ? -1 : 1);
    store.ck = { ...(store.ck || {}), ...(inc.ck || {}) };
    store.sweep = { ...(store.sweep || {}), ...(inc.sweep || {}) };
    store.pv = { ...(store.pv || {}), ...(inc.pv || {}) };
    if (inc.lvl) store.lvl = inc.lvl;
    if (inc.sw && Object.values(inc.sw).some(Boolean)) store.sw = inc.sw;
    if (inc.me && !store.me) store.me = inc.me;
    if (inc.where && !store.where) store.where = inc.where;
    save();
    return map;
  }

  function restore(d) {
    let open;
    if (d && d.store && d.v >= 2) {
      const map = mergeIn(d.store);
      open = map[d.store.cur] || Object.values(map)[0];
    } else {
      const c = caseFromV1(d || {});
      const map = mergeIn({ cases: [c], log: (d.log || []).map(x => ({ ...x, cs: c.id })), ck: d.ck, sweep: d.sweep, pv: d.pv, lvl: d.lvl, sw: d.sw });
      open = map[c.id];
    }
    const w = store.sw || {};
    $('#sName').value = w.n || ''; $('#sAddr').value = w.a || ''; $('#sPrev').value = w.p || ''; $('#sEmail').value = w.e || '';
    if (open) openCase(open);
    drawLog(); drawCases();
  }

  const passOk = (p, p2, m) => {
    if (p.length < 12) { m.textContent = 'Use a passphrase of at least 12 characters. Four random words works well.'; return false; }
    if (p !== p2) { m.textContent = 'The two passphrases do not match. Check both boxes so you do not lock yourself out.'; return false; }
    return true;
  };

  async function runExport(mode, btn) {
    const m = msgOf(btn), p = $('#pass').value, p2 = $('#passConfirm').value;
    if (!passOk(p, p2, m)) return;
    $('#export').disabled = $('#exportCopy').disabled = true;
    m.textContent = 'Encrypting...';
    try {
      const data = await encrypt(p);
      if (mode === 'file') {
        if (await saveFile('redress-case-' + iso(today()) + '.redress', data, 'application/json', m)) {
          m.textContent = 'Encrypted case file saved. Lose the passphrase and it cannot be opened, by anyone.';
        }
      } else {
        copy(data, m, 'Encrypted text copied. Paste it anywhere you keep notes.');
      }
      $('#pass').value = $('#passConfirm').value = '';
    } finally {
      $('#export').disabled = $('#exportCopy').disabled = false;
    }
  }
  $('#export').addEventListener('click', e => runExport('file', e.target));
  $('#exportCopy').addEventListener('click', e => runExport('copy', e.target));
  $('#impFile').addEventListener('change', async e => { const f = e.target.files[0]; if (f) $('#impText').value = await f.text(); });
  $('#import').addEventListener('click', async e => {
    const btn = e.target, m = msgOf(btn);
    btn.disabled = true;
    m.textContent = 'Unlocking...';
    try {
      restore(await decrypt($('#impText').value.trim(), $('#impPass').value));
      $('#impPass').value = '';
      m.textContent = 'Case restored. Everything is back where you left it.';
    } catch (err) {
      m.textContent = 'Could not open it. Check the passphrase and that the whole file was pasted.';
    } finally {
      btn.disabled = false;
    }
  });

  /* Privacy: delete everything */
  let wipeArmed = false, wipeTimer = null;
  $('#wipe').addEventListener('click', async e => {
    const btn = e.target, m = msgOf(btn);
    if (!wipeArmed) {
      wipeArmed = true;
      btn.textContent = 'Tap again to confirm';
      m.textContent = 'This cannot be undone.';
      clearTimeout(wipeTimer);
      wipeTimer = setTimeout(() => { wipeArmed = false; btn.textContent = 'Delete everything on this device'; }, 6000);
      return;
    }
    clearTimeout(wipeTimer);
    wipeArmed = false;
    try { localStorage.removeItem(K1); localStorage.removeItem(K2); } catch (err) {}
    try { if (window.caches) { for (const k of await caches.keys()) if (k.startsWith('redress')) await caches.delete(k); } } catch (err) {}
    try { if (navigator.serviceWorker) { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } } catch (err) {}
    store = { v: 2, cases: [] };
    applyTheme();
    $('#yWhere').value = '';
    $$('input:not([type=checkbox]):not([type=date]):not([type=file]),textarea').forEach(i => { i.value = ''; });
    $('#impFile').value = '';
    $$('#remember,#sRemember,#former,#never').forEach(c => { c.checked = false; });
    $('#closedWrap').classList.add('hide');
    S.none = true;
    S.leaked = new Set();
    S.asks = new Set(defAsks());
    S.sent = iso(today());
    $('#sent').value = S.sent;
    S.dec = null;
    setKind('first');
    btn.textContent = 'Deleted';
    m.textContent = 'Everything Redress stored on this device has been deleted.';
    drawBlank();
    drawOrgs();
    drawLeaks();
    drawAsks();
    render();
    drawDec();
    drawCases();
    drawBrokers();
    drawLog();
    drawPrevent();
  });

  /* Install */
  let deferred = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (S.view === 'install') drawInstall(); });
  $('#instBtn').addEventListener('click', async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; drawInstall(); });
  function drawInstall() {
    const ua = navigator.userAgent;
    const os = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(ua) ? 'android' : 'desktop';
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    $$('.os .step').forEach(x => x.classList.toggle('mine', x.dataset.os === os));
    $('#instState').textContent = standalone ? 'You are using the installed app. Nothing more to do.' : deferred ? 'Your browser can install Redress in one tap.' : 'Follow the steps for your device, highlighted below.';
    $('#instRow').classList.toggle('hide', !deferred || standalone);
  }

  /* Wiring */
  $('#never').addEventListener('change', e => {
    const nv = e.target.checked;
    if (nv) { $('#former').checked = false; $('#closedWrap').classList.add('hide'); S.asks.add('source'); ['transfer', 'flag', 'acc', 'retain', 'min'].forEach(k => S.asks.delete(k)); }
    else { S.asks.delete('source'); ['transfer', 'flag', 'acc'].forEach(k => S.asks.add(k)); offAsks().forEach(k => S.asks.delete(k)); }
    drawAsks(); render();
  });
  $('#former').addEventListener('change', e => {
    const f = e.target.checked;
    if (f && $('#never').checked) { $('#never').checked = false; S.asks.delete('source'); }
    $('#closedWrap').classList.toggle('hide', !f);
    if (f) { S.asks.add('retain'); S.asks.add('min'); S.asks.delete('transfer'); S.asks.delete('flag'); }
    else { S.asks.delete('retain'); S.asks.add('transfer'); S.asks.add('flag'); offAsks().forEach(k => S.asks.delete(k)); }
    drawAsks(); render();
  });
  ['#yClosed', '#yName', '#yRef', '#yAcc', '#cName', '#cEmail', '#cRef', '#cDate', '#cTitle', '#oEmail'].forEach(s => $(s).addEventListener('input', render));
  $('#sent').addEventListener('input', () => {
    S.sent = $('#sent').value;
    const c = curCase();
    if (c) { c.sent = S.sent; if (c.status === 'draft' && S.sent) c.status = 'sent'; }
    render(); drawCases();
  });
  $('#markSent').addEventListener('click', e => {
    const m = msgOf(e.target);
    if (!S.sent) { S.sent = iso(today()); $('#sent').value = S.sent; }
    let c = curCase();
    if (!c) c = addCase();
    if (!c) return;
    c.sent = S.sent;
    if (c.status === 'draft') c.status = 'sent';
    save(); render(); drawCases();
    m.textContent = `Saved to My cases. ${c.org === 'other' ? 'They' : caseName(c)} must reply by ${nice(plusMonth(parse(c.sent)))}.`;
  });

  /* My cases */
  const ST = [['draft', 'Not sent yet'], ['sent', 'Sent, waiting'], ['replied', 'Reply received'], ['chased', 'Chased'], ['complained', 'Complained to regulator'], ['closed', 'Closed']];
  let loading = false, rmArmed = null;
  function curCase() { return store.cases.find(c => c.id === store.cur) || null; }
  function caseName(c) {
    if (c.org === 'other') return (c.custom && c.custom.n || '').trim() || (c.moved ? 'Your earlier case' : 'Another company');
    const o = LIB.find(x => x.id === c.org);
    return o ? orgLabel(o).replace(/\s*\(.*\)$/, '') : c.org;
  }
  function curLabel() {
    const o = !S.none && LIB.find(x => x.id === S.org);
    return o ? orgLabel(o).replace(/\s*\(.*\)$/, '') : ($('#cName').value.trim() || 'this company');
  }
  const defAsks = () => ASKS.filter(a => a[3]).map(a => a[0]);
  const offAsks = () => { const o = LIB.find(x => x.id === S.org); return o && Array.isArray(o.noAsk) ? o.noAsk : []; };
  function draftAsks() {
    const s = new Set(defAsks());
    if ($('#never').checked) { s.add('source'); ['transfer', 'flag', 'acc', 'retain', 'min'].forEach(k => s.delete(k)); }
    else if ($('#former').checked) { s.add('retain'); s.add('min'); s.delete('transfer'); s.delete('flag'); }
    offAsks().forEach(k => s.delete(k));
    return s;
  }
  function persistCase() {
    if (loading) return;
    const c = curCase();
    if (!c) return;
    Object.assign(c, { org: S.org, custom: { n: $('#cName').value, e: $('#cEmail').value, r: $('#cRef').value, d: $('#cDate').value, t: $('#cTitle').value }, leaked: [...S.leaked], asks: [...S.asks], kind: S.kind, n: $('#yName').value, ref: $('#yRef').value, acc: $('#yAcc').value, f: $('#former').checked, nv: $('#never').checked, c: $('#yClosed').value, reply: $('#reply').value, dec: S.dec });
    if (c.org !== 'other' || c.custom.n.trim()) c.unknown = 0;
    save();
  }
  function openCase(id) {
    const c = store.cases.find(x => x.id === id);
    if (!c) return;
    S.none = false; loading = true;
    const cu = c.custom || {};
    $('#cName').value = cu.n || ''; $('#cEmail').value = cu.e || ''; $('#cRef').value = cu.r || ''; $('#cDate').value = cu.d || ''; $('#cTitle').value = cu.t || '';
    $('#yName').value = c.n || (store.me && store.me.n) || ''; $('#yRef').value = c.ref || ''; $('#yAcc').value = c.acc || '';
    $('#former').checked = !!c.f; $('#never').checked = !!c.nv; $('#yClosed').value = c.c || ''; $('#closedWrap').classList.toggle('hide', !c.f);
    S.sent = c.sent || iso(today()); $('#sent').value = S.sent; $('#reply').value = c.reply || ''; S.dec = c.dec || null;
    setKind(c.kind || 'first'); $('#found').textContent = '';
    setOrg(c.org, true);
    const o = LIB.find(x => x.id === c.org);
    S.leaked = new Set(c.leaked || (o ? o.leaked : []));
    S.asks = new Set(c.asks || defAsks());
    store.cur = id; loading = false;
    drawLeaks(); drawAsks(); drawDec(); render(); drawCases();
  }
  function newDraft(k) {
    S.none = !k; loading = true; store.cur = null; save();
    ['#cName', '#cEmail', '#cRef', '#cDate', '#cTitle', '#yRef', '#yAcc', '#yClosed', '#reply', '#pasteText', '#oEmail'].forEach(s => { $(s).value = ''; });
    $('#found').textContent = '';
    $('#yName').value = (store.me && store.me.n) || '';
    $('#former').checked = false; $('#never').checked = false; $('#closedWrap').classList.add('hide');
    S.sent = iso(today()); $('#sent').value = S.sent; S.dec = null; setKind('first'); S.asks = new Set(defAsks());
    if (!k) { const f = LIB.find(x => !store.cases.some(c => c.org === x.id)); k = f ? f.id : 'other'; }
    loading = false; setOrg(k); drawAsks(); drawDec(); drawCases();
  }
  function addCase() {
    const ex = S.org !== 'other' && store.cases.find(x => x.org === S.org);
    if (ex) { openCase(ex.id); return ex; }
    const first = !store.cases.length;
    const c = { id: uid(), org: S.org, custom: blankCustom(), leaked: null, asks: null, kind: 'first', sent: '', status: 'draft', created: iso(today()) };
    store.cases.push(c); store.cur = c.id;
    if (first) (store.log || []).forEach(x => { if (!x.cs) x.cs = c.id; });
    persistCase(); drawCases(); return c;
  }
  function due(c) { if (!c.sent) return null; const d = plusMonth(parse(c.sent)); return { d, left: Math.round((d - today()) / 864e5) }; }
  function caseLine(c) {
    if (c.unknown) return 'Which company was this? Open it and pick in step 1.';
    if (!c.sent) return c.moved ? 'Add the date you sent it to see your deadline.' : 'Not sent yet.';
    const u = due(c);
    if (['replied', 'closed', 'complained'].includes(c.status)) return 'Sent ' + nice(parse(c.sent)) + '.';
    return 'Sent ' + nice(parse(c.sent)) + '. Reply due ' + nice(u.d) + (u.left > 0 ? `, ${u.left} day${u.left === 1 ? '' : 's'} left.` : u.left === 0 ? ', today.' : `, overdue by ${-u.left} day${u.left === -1 ? '' : 's'}.`);
  }
  function drawCases() {
    const el = $('#cases'), cs = store.cases, c = curCase();
    const dc = $('#decCase');
    $('#decCaseWrap').classList.toggle('hide', !cs.length);
    if (cs.length) {
      dc.innerHTML = cs.map(x => `<option value="${esc(x.id)}">${esc(caseName(x))}</option>`).join('') + (c ? '' : '<option value="">Current letter, not saved</option>');
      dc.value = c ? c.id : '';
    }
    if (!cs.length) {
      el.innerHTML = `<div class="cbar"><div><b>My cases</b><span>In more than one breach? Save each company as a case and track every deadline in one place.</span></div>${S.none ? '' : `<button class="btn" type="button" data-ca="add">Add ${esc(curLabel())} to My cases</button>`}</div>`;
      return;
    }
    const note = store.note === 1 ? `<div class="newnote"><span><b>New: My cases.</b> Your earlier case is saved here and nothing was lost. Add the date you sent it to get your deadline back.</span><button class="btn" type="button" data-ca="note">Got it</button></div>` : '';
    const card = x => {
      const u = due(x), late = u && u.left < 0 && ['sent', 'chased'].includes(x.status), st = ST.find(s => s[0] === x.status) || ST[0];
      return `<button type="button" class="card" data-open="${esc(x.id)}" aria-current="${x.id === store.cur}"><b><span>${esc(caseName(x))}</span><span class="st ${late ? 'late' : esc(st[0])}">${late ? 'Overdue' : esc(st[1])}</span></b><small>${esc(caseLine(x))}</small></button>`;
    };
    const draft = c ? '' : S.none
      ? `<div class="card new" aria-current="true"><b><span>New case</span><span class="st">Not saved</span></b><small>Pick the company in step 1.</small></div>`
      : `<div class="card new" aria-current="true"><b><span>${esc(curLabel())}</span><span class="st">Not saved</span></b><small>This letter isn't in My cases yet.</small><div class="row row-xs"><button class="btn pri" type="button" data-ca="add">Add to My cases</button></div></div>`;
    const ctl = c ? `<div class="cctl"><label class="note note-flush" for="cStatus">Status</label><select id="cStatus">${ST.map(s => `<option value="${s[0]}"${s[0] === c.status ? ' selected' : ''}>${s[1]}</option>`).join('')}</select><button class="btn" type="button" data-ca="rm">${rmArmed === c.id ? 'Tap again to remove' : 'Remove case'}</button></div>` : '';
    el.innerHTML = note + `<div class="chead"><h2>My cases <span class="tag">${cs.length}</span></h2><button class="btn" type="button" data-ca="new">+ New case</button></div><div class="clist">${draft}${cs.map(card).join('')}</div>` + ctl;
  }

  $('#cases').addEventListener('click', e => {
    const o = e.target.closest('[data-open]'), a = e.target.closest('[data-ca]');
    if (o) { if (o.dataset.open !== store.cur) openCase(o.dataset.open); return; }
    if (!a) return;
    const k = a.dataset.ca;
    if (k === 'add') addCase();
    else if (k === 'new') { newDraft(); $('#orgQ').focus(); }
    else if (k === 'note') { store.note = 2; save(); drawCases(); }
    else if (k === 'rm') {
      const c = curCase();
      if (!c) return;
      if (rmArmed !== c.id) { rmArmed = c.id; drawCases(); setTimeout(() => { if (rmArmed === c.id) { rmArmed = null; drawCases(); } }, 6000); return; }
      rmArmed = null;
      store.cases = store.cases.filter(x => x.id !== c.id);
      (store.log || []).forEach(x => { if (x.cs === c.id) delete x.cs; });
      newDraft(c.org);
    }
  });
  $('#cases').addEventListener('change', e => {
    if (e.target.id !== 'cStatus') return;
    const c = curCase();
    if (c) { c.status = e.target.value; save(); drawCases(); }
  });

  function drawWhere() {
    const d = dpa();
    const ro = rawOrg();
    document.body.classList.toggle('eu', !!d);
    $$('.idno').forEach(x => { x.textContent = idNo(); });
    $('#whereNote').textContent = d
      ? 'Your letters cite the GDPR, and the complaint step points to the ' + d[2].replace(' of my ', ' of your ') + '.'
      : (!S.none && ro.law === 'GDPR')
        ? `This company is regulated in the EU, so this letter cites the GDPR and ${ro.reg}. As a UK resident, you can also complain to the ICO if they serve UK customers.`
        : 'Your letters cite the UK GDPR, and the complaint step points to the ICO. In the EU or EEA? Pick your country.';
  }

  $('#yWhere').innerHTML = '<option value="">United Kingdom</option><optgroup label="EU and EEA">' + DPAS.map(d => `<option value="${d[0]}">${esc(d[1])}</option>`).join('') + '</optgroup>';
  if (store.where && !dpa()) store.where = '';
  if (!store.where && !store.cases.length) {
    try {
      const r = (navigator.languages || [navigator.language]).map(l => (String(l).split('-')[1] || '').toUpperCase()).find(c => DPAS.some(d => d[0] === c));
      if (r) store.where = r;
    } catch (e) {}
  }
  $('#yWhere').value = store.where || '';
  $('#yWhere').addEventListener('change', e => {
    store.where = e.target.value;
    save();
    render();
    if (S.view === 'sweep') drawBrokers();
    if (S.view === 'casefile') drawLog();
  });

  $('#remember').addEventListener('change', e => { if (e.target.checked) render(); else { delete store.me; save(); } });
  if (store.me) {
    $('#yName').value = store.me.n || ''; $('#yRef').value = store.me.r || ''; $('#yAcc').value = store.me.a || '';
    $('#former').checked = !!store.me.f; $('#never').checked = !!store.me.nv; $('#yClosed').value = store.me.c || '';
    $('#closedWrap').classList.toggle('hide', !store.me.f); $('#remember').checked = true;
  }
  if (store.sw) {
    $('#sName').value = store.sw.n || ''; $('#sAddr').value = store.sw.a || ''; $('#sPrev').value = store.sw.p || ''; $('#sEmail').value = store.sw.e || '';
    $('#sRemember').checked = true;
  }
  $('#sent').value = S.sent;
  $('#lgDate').value = iso(today());

  function route() {
    const h = location.hash.slice(1);
    if (['respond', 'decoder', 'sweep', 'prevent', 'casefile', 'privacy', 'install'].includes(h)) show(h);
    else if (h === 'cases') { if (S.view !== 'respond') show('respond'); $('#cases').scrollIntoView(); }
    else if (h === 'other' || LIB.some(o => o.id === h)) {
      const c = curCase();
      if (!(c ? c.org === h : S.org === h && !S.none)) pickOrg(h);
      show('respond');
    }
  }
  addEventListener('hashchange', route);

  loading = true; drawAsks(); setOrg(S.org); loading = false;
  if (curCase()) openCase(store.cur); else { store.cur = null; drawCases(); }
  route();

  function drawCovers() {
    const el = $('#covers');
    if (!el) return;
    const L2 = LIB.filter(x => !x.hidden), top = L2.slice(0, 4), more = L2.length - top.length;
    el.innerHTML = 'Ready for ' + top.map(x => `<a href="#${esc(x.id)}">${esc(x.short || orgLabel(x))}</a>`).join(', ') + (more > 0 ? ` and ${more} more breaches` : '') + ', or any other UK or EU company.';
  }
  drawCovers();

  fetch('breaches.json')
    .then(r => r.ok ? r.json() : [])
    .then(list => {
      if (!Array.isArray(list)) return;
      list.forEach(b => {
        if (!b || !b.id || b.hidden) return;
        const idx = LIB.findIndex(x => x.id === b.id);
        if (idx >= 0) LIB[idx] = b;
        else LIB.push(b);
      });
      LIB.sort((x, y) => (y.date || '').localeCompare(x.date || ''));
      drawCovers();
      const c = curCase();
      if (c && !c.leaked && LIB.some(x => x.id === c.org)) openCase(c.id);
      drawOrgs();
      updateTitle();
      render();
      drawCases();
      route();
    })
    .catch(() => {});

  try {
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  } catch (e) {}
})();
