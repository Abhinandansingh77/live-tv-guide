/* Live TV guide prototype: D-pad navigation, focus model and states.
   Keys: arrows = D-pad, Enter = OK, Esc/Backspace = Back, H = hide legend.
   Focus areas, top to bottom: For You row → genre chips → grid. Back always goes up one level. */
(function () {
  const E = window.EPG, MIN = E.MIN;
  const PX = 10;                          // 10px per minute
  const PROG_X = 272;                     // programs start after the 260px channel column + 12px gap
  const PROG_W = 1456;                    // visible width of the time window
  const VIEW_MS = (PROG_W / PX) * MIN;
  const PITCH = 96;                       // 84px row + 12px gap
  const ROWS_TOP = 44;                    // rows start under the time header
  const $ = (s) => document.querySelector(s);
  const stage = $('#stage'), guide = $('#guide');
  const byId = {}, progById = {}, genreById = {};
  E.channels.forEach((c) => { byId[c.id] = c; c.programs.forEach((p) => (progById[p.id] = p)); });
  E.genres.forEach((g) => (genreById[g.id] = g));

  /* ---------- helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (t) => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const now = () => Date.now();
  const minsLeft = (p) => Math.max(1, Math.round((p.end - now()) / MIN));
  const durLabel = (m) => (m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min');
  const isLive = (p) => p.start <= now() && p.end > now();
  const progress = (p) => Math.min(100, Math.max(0, ((now() - p.start) / (p.end - p.start)) * 100));
  const xOf = (t) => ((t - E.base) / MIN) * PX;
  const floor30 = (t) => Math.floor(t / (30 * MIN)) * 30 * MIN;
  const liveProgram = (ch) => ch.programs.find(isLive) || ch.programs[0];
  const navigable = (ch) => ch.programs.filter((p) => p.end > now() && p.start < E.horizon);
  function programAt(ch, t) {
    const l = navigable(ch);
    return l.find((p) => p.start <= t && p.end > t) || (t < l[0].start ? l[0] : l[l.length - 1]);
  }
  const art = (ch, p, size) => window.Art.url(ch.genre, p.noInfo ? ch.name : p.title, size);   // program photo, or illustrated fallback

  // Channel logo: a coloured wordmark per network brand (stand-in for real logos from the content feed)
  const LOGO_COLORS = [['#E45FC6', '#111212'], ['#63D2AC', '#111212'], ['#87A4EE', '#111212'], ['#EB6767', '#111212'], ['#FFDE36', '#111212'], ['#F2F3F5', '#111212'], ['#414556', '#FFFFFF'], ['#E8A05C', '#111212']];
  function logoHTML(ch, size) {
    const [first, ...rest] = ch.name.split(' ');
    let h = 0; for (const c of first) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const [bg, fg] = LOGO_COLORS[h % LOGO_COLORS.length];
    return `<span class="logo logo-${size}${ch.owned ? '' : ' locked'}" style="background:${bg};color:${fg}"><b>${esc(first)}</b>${rest.length ? `<i>${esc(rest.join(' '))}</i>` : ''}</span>`;
  }

  /* ---------- fit the 1920x1080 TV frame to the window ---------- */
  function fit() { const s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `translate(-50%, -50%) scale(${s})`; }
  addEventListener('resize', fit); fit();

  /* ---------- state ---------- */
  const S = {
    mode: 'loading',            // loading | foryou | chips | grid | empty | sheet | error | playing
    fy: 0, fyItems: [],
    list: [], row: 0, prog: null, anchor: now(), win: E.base, top: 0,
    genre: 'all', mine: false, chip: 2,
    sheet: { btn: 0, ch: null, p: null, learned: false, from: 'grid' },
    error: { btn: 0, ch: null, p: null, from: 'foryou' },
    playing: byId[E.recentIds[0]],
  };

  const CHIPS = [
    { type: 'mine', label: 'My channels' },
    { id: 'recent', label: 'Recent' },
    { id: 'all', label: 'All channels' },
    ...E.genres.map((g) => ({ id: g.id, label: g.label })),
  ];
  const labelFor = (id) => CHIPS.find((c) => c.id === id).label;

  function listFor(g) {
    let l = g === 'recent' ? E.recentIds.map((id) => byId[id]) : g === 'all' ? E.channels : E.channels.filter((c) => c.genre === g);
    return S.mine ? l.filter((c) => c.owned) : l;
  }

  /* ---------- top bar ---------- */
  function renderTopbar() {
    const d = new Date();
    $('.brand .date').textContent = 'Today, ' + d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    $('#clock').textContent = fmt(now());
    const ch = S.playing, p = liveProgram(ch);
    $('#now-watching').innerHTML = `<span class="nw-thumb" style="background-image:${art(ch, p, 'thumb')}"></span><span class="nw-text"><small>Now watching</small><b>${ch.number} ${esc(ch.name)}</b></span>`;
  }

  /* ---------- For You: owned, live, diverse ---------- */
  function buildForYou() {
    const recentGenres = {};
    E.recentIds.forEach((id) => (recentGenres[byId[id].genre] = (recentGenres[byId[id].genre] || 0) + 1));
    const cands = E.channels.filter((c) => c.owned && !c.programs[0].noInfo).map((c) => {
      const p = liveProgram(c);
      let score = E.popularity(c.id + p.id) / 997, reason = 'Popular now';
      if (E.recentIds.includes(c.id)) { score += 1.2; reason = 'You watch this'; }
      else if (recentGenres[c.genre]) { score += 0.3 * recentGenres[c.genre]; reason = 'More ' + genreById[c.genre].label; }
      if ((p.end - now()) / MIN < 10) score -= 1;              // about to end: not worth recommending
      return { c, p, score, reason };
    }).sort((a, b) => b.score - a.score);
    const out = [], per = {};
    for (const x of cands) {
      if ((per[x.c.genre] || 0) >= 3) continue;                // max 3 per genre keeps the row varied
      if (out.some((o) => o.p.title === x.p.title)) continue;  // never the same show twice
      per[x.c.genre] = (per[x.c.genre] || 0) + 1; out.push(x);
      if (out.length === 8) break;
    }
    if (!E.recentIds.length) out.forEach((x) => (x.reason = 'Popular now')); // new user fallback
    return out;
  }
  function renderForYou() {
    $('.fy-track').innerHTML = S.fyItems.map((x, i) => `
      <div class="fy-card" style="left:${i * 301}px">
        <div class="fy-art" style="background-image:${art(x.c, x.p, 'thumb')}"></div>
        <div class="fy-shade"></div>
        <div class="fy-reason">${x.reason}</div>
        <div class="fy-text"><div class="fy-title">${esc(x.p.title)}</div><div class="fy-meta">${x.c.number} ${esc(x.c.name)} · <span class="left">${minsLeft(x.p)} min left</span></div></div>
        <div class="fy-progress"><i style="width:${progress(x.p)}%"></i></div>
      </div>`).join('');
  }
  function updateForYouFocus() {
    document.querySelectorAll('.fy-card').forEach((c, i) => c.classList.toggle('focused', S.mode === 'foryou' && i === S.fy));
    const max = Math.max(0, S.fyItems.length * 301 - 24 - 1728);
    const off = Math.min(max, Math.max(0, S.fy * 301 + 277 + 40 - 1728));
    $('.fy-track').style.transform = `translateX(${-off}px)`;
  }

  /* ---------- genre chips ---------- */
  function renderChips() {
    const track = $('.chip-track');
    track.innerHTML = CHIPS.map((c, i) => {
      const f = S.mode === 'chips' && S.chip === i ? ' focused' : '';
      const html = c.type === 'mine'
        ? `<div class="chip${S.mine ? ' on' : ''}${f}"><i class="ti ${S.mine ? 'ti-square-check' : 'ti-square'}" aria-hidden="true"></i>${c.label}</div><span class="chip-sep"></span>`
        : `<div class="chip${S.genre === c.id ? ' selected' : ''}${f}">${c.label}<span class="cnt">${listFor(c.id).length}</span></div>`;
      return html;
    }).join('');
    const el = track.querySelectorAll('.chip')[S.chip];
    const max = Math.max(0, track.scrollWidth - 1728);
    const off = el ? Math.min(max, Math.max(0, el.offsetLeft + el.offsetWidth + 60 - 1728)) : 0;
    track.style.transform = `translateX(${-off}px)`;
  }
  let chipTimer = null;
  function previewChip() {                  // moving along the chips filters the grid below, after a short pause
    clearTimeout(chipTimer);
    const c = CHIPS[S.chip];
    if (!c.id || c.id === S.genre) return;
    chipTimer = setTimeout(() => { applyGenre(c.id); renderAll(); }, 250);
  }
  function applyGenre(id) { clearTimeout(chipTimer); S.genre = id; resetGrid(); }
  function resetGrid() { S.list = listFor(S.genre); S.row = 0; S.win = E.base; S.anchor = now(); S.prog = null; }

  /* ---------- grid ---------- */
  const rowsEl = $('.rows'), rowEls = new Map();
  function buildTimeHeader() {
    const h = [];
    for (let t = E.base; t < E.horizon; t += 30 * MIN) h.push(`<div class="time-mark" style="left:${xOf(t)}px">${fmt(t)}</div>`);
    $('.time-track').innerHTML = h.join('');
  }
  function tileInner(ch, p) {
    if (p.noInfo) return `<div class="t">Program info unavailable</div>`;
    const lock = ch.owned ? '' : '<i class="ti ti-lock" aria-hidden="true"></i>';
    return `<div class="t">${lock}${esc(p.title)}</div><div class="m">${fmt(p.start)} – ${fmt(p.end)}</div><div class="prog"><i></i></div>`;
  }
  function makeRow(ch) {
    const el = document.createElement('div');
    el.className = 'row' + (ch.owned ? '' : ' locked');
    el.innerHTML = `<div class="ch-cell"><span class="num">${ch.number}</span>${logoHTML(ch, 'lg')}${ch.owned ? '' : '<i class="ti ti-lock ch-lock" aria-hidden="true"></i>'}</div><div class="ptrack-viewport"><div class="ptrack"></div></div>`;
    const track = el.querySelector('.ptrack');
    const html = [];
    for (const p of ch.programs) {
      if (p.end <= E.base) continue;
      if (p.start >= E.horizon) break;
      const s = Math.max(p.start, E.base), w = ((p.end - s) / MIN) * PX - 12;
      const cls = 'tile' + (ch.owned ? '' : ' locked') + (p.noInfo ? ' noinfo' : '') + (w < 150 ? ' small' : '') + (w < 64 ? ' tiny' : '');
      html.push(`<div class="${cls}" data-p="${p.id}" style="left:${xOf(s)}px;width:${w}px">${tileInner(ch, p)}</div>`);
    }
    track.innerHTML = html.join('');
    el._track = track; el._ch = ch;
    updateRowLive(el);
    return el;
  }
  function updateRowLive(el) {
    const n = now();
    el.querySelectorAll('.tile').forEach((t) => {
      const p = progById[t.dataset.p];
      if (p.noInfo) return;
      const live = p.start <= n && p.end > n;
      t.classList.toggle('past', p.end <= n);
      if (live !== t.classList.contains('live')) {
        t.classList.toggle('live', live);
        const m = t.querySelector('.m');
        if (m && !live) m.textContent = `${fmt(p.start)} – ${fmt(p.end)}`;
      }
      if (live) {
        const m = t.querySelector('.m'); if (m) m.textContent = `${minsLeft(p)} min left`;
        const b = t.querySelector('.prog i'); if (b) b.style.width = progress(p) + '%';
      }
    });
  }
  // A program that started before the visible window keeps its title at the window's left edge
  function stickTitle(el, ch) {
    if (el._stuck) { el._stuck.style.paddingLeft = ''; el._stuck = null; }
    const p = ch.programs.find((q) => q.start < S.win && q.end > S.win && q.end > E.base);
    if (!p) return;
    const t = el.querySelector(`.tile[data-p="${p.id}"]`); if (!t) return;
    const off = xOf(S.win) - xOf(Math.max(p.start, E.base));
    if (off > 0) { t.style.paddingLeft = 18 + off + 'px'; el._stuck = t; }
  }
  const visibleRows = () => (guide.classList.contains('grid-mode') ? 5 : 3);

  function renderGrid() {
    const n = S.list.length, vis = visibleRows();
    S.top = Math.max(0, Math.min(S.row - 1, n - vis));       // focus rides on the 2nd row while content scrolls
    const from = Math.max(0, S.top - 3), to = Math.min(n, S.top + vis + 3);
    const keep = new Set(), tx = `translateX(${-xOf(S.win)}px)`;
    for (let i = from; i < to; i++) {
      const ch = S.list[i]; keep.add(ch.id);
      let el = rowEls.get(ch.id);
      const y = `translateY(${(i - S.top) * PITCH}px)`;
      if (!el) {
        el = makeRow(ch);
        el.style.transition = 'none'; el._track.style.transition = 'none';
        el.style.transform = y; el._track.style.transform = tx;
        rowsEl.appendChild(el); rowEls.set(ch.id, el);
        el.offsetHeight; el.style.transition = ''; el._track.style.transition = '';
      } else { el.style.transform = y; el._track.style.transform = tx; }
      el.classList.toggle('active', S.mode === 'grid' && i === S.row);
      stickTitle(el, ch);
    }
    for (const [id, el] of rowEls) if (!keep.has(id)) { el.remove(); rowEls.delete(id); }
    document.querySelectorAll('.tile.focused').forEach((t) => t.classList.remove('focused'));
    if (S.mode === 'grid' && S.prog) { const t = rowsEl.querySelector(`.tile[data-p="${S.prog.id}"]`); if (t) t.classList.add('focused'); }
    $('.time-track').style.transform = tx;
    placeRing();
    const nl = $('.now-line'), x = PROG_X + xOf(now()) - xOf(S.win);
    nl.style.left = x + 'px'; nl.style.display = x < PROG_X ? 'none' : '';
    $('#grid').classList.toggle('is-empty', n === 0);
    renderEmpty();
  }
  // One white outline that glides between tiles. It lives outside the clipped rows, so it is never cut off.
  function placeRing() {
    const ring = $('.focus-ring');
    if (S.mode !== 'grid' || !S.prog) { ring.classList.remove('show'); return; }
    const s = Math.max(S.prog.start, E.base);
    let x = xOf(s) - xOf(S.win), w = ((S.prog.end - s) / MIN) * PX - 12;
    if (x < 0) { w += x; x = 0; }
    w = Math.min(w, PROG_W - x);
    ring.style.transform = `translate(${PROG_X + x}px, ${ROWS_TOP + (S.row - S.top) * PITCH}px)`;
    ring.style.width = w + 'px';
    ring.classList.add('show');
  }
  function ensureVisible(p, force) {
    if (p.start <= now()) { if (force || p.end <= S.win + 20 * MIN) S.win = E.base; return; }
    if (p.start < S.win && (force || p.end <= S.win + 20 * MIN)) S.win = Math.max(E.base, floor30(p.start));
    while (p.start > S.win + VIEW_MS - 45 * MIN) S.win += 30 * MIN;
  }

  /* ---------- empty filter state ---------- */
  function renderEmpty() {
    const el = $('.empty-state');
    if (S.list.length) { el.innerHTML = ''; return; }
    const g = labelFor(S.genre);
    el.innerHTML = `<h3>None of your channels are in ${g}</h3><p>${g} channels are in packages that aren't part of your plan.</p><div class="btn${S.mode === 'empty' ? ' focused' : ''}">Show all ${g} channels</div>`;
  }

  /* ---------- detail panel + hero (debounced so holding a key doesn't flicker) ---------- */
  let detailKey = null, detailTimer = null, heroLayer = 'a';
  function focusedItem() {
    const m = S.mode === 'sheet' ? S.sheet.from : S.mode === 'error' ? S.error.from : S.mode;
    if (m === 'foryou' && S.fyItems[S.fy]) return { ch: S.fyItems[S.fy].c, p: S.fyItems[S.fy].p };
    if (m === 'grid' && S.prog) return { ch: S.list[S.row], p: S.prog };
    if ((m === 'chips' || m === 'empty') && S.list.length) return { ch: S.list[0], p: liveProgram(S.list[0]) };  // preview where Down lands
    return { ch: S.playing, p: liveProgram(S.playing) };
  }
  function detailHTML(ch, p) {
    const live = isLive(p);
    const access = !ch.owned
      ? `<div class="d-access locked"><i class="ti ti-lock" aria-hidden="true"></i>Not in your package · Part of ${ch.pack}</div>`
      : ch.tier === 'fta' ? `<div class="d-access"><i class="ti ti-circle-check" aria-hidden="true"></i>Free-to-air</div>`
      : `<div class="d-access"><i class="ti ti-circle-check" aria-hidden="true"></i>Included in your ${ch.pack}</div>`;
    const action = !ch.owned ? 'See options' : live || p.noInfo ? 'Watch now' : 'Watch channel now';
    let status;
    if (p.noInfo) status = `<span>Program info unavailable</span>`;
    else if (live) status = `<span class="live-pill">LIVE</span><span>${fmt(p.start)} – ${fmt(p.end)}</span><div class="bar"><i style="width:${progress(p)}%;${ch.owned ? '' : 'background:#6B7085'}"></i></div><span>${minsLeft(p)} min left</span>`;
    else status = `<span>Starts ${fmt(p.start)} · ${durLabel(Math.round((p.end - p.start) / MIN))}</span>`;
    return `<div class="d-channel">${logoHTML(ch, 'sm')}<b>${ch.number}</b><span>${esc(ch.name)} · ${genreById[ch.genre].label}</span></div>
      <div class="d-title">${p.noInfo ? esc(ch.name) : esc(p.title)}</div>
      <div class="d-status">${status}</div>
      <div class="d-synopsis">${p.noInfo ? 'Guide information for this channel isn’t available right now. You can still watch it.' : esc(p.synopsis)}</div>
      <div class="d-foot"><div class="d-action"><span class="key">OK</span>${action}</div>${access}</div>`;
  }
  function setHero(ch, p) {
    const next = heroLayer === 'a' ? 'b' : 'a';
    const img = art(ch, p, 'full');
    const cur = $('.hero-img.' + heroLayer);
    if (cur.style.backgroundImage === img) return;
    const el = $('.hero-img.' + next);
    el.style.backgroundImage = img;
    el.classList.add('on'); cur.classList.remove('on'); heroLayer = next;
  }
  function renderDetail(force) {
    const it = focusedItem(), key = it.ch.id + it.p.id;
    if (key === detailKey && !force) return;
    const el = $('#detail');
    const paint = () => { el.innerHTML = detailHTML(it.ch, it.p); el.classList.remove('fading'); setHero(it.ch, it.p); detailKey = key; };
    clearTimeout(detailTimer);
    if (detailKey === null || force) { paint(); return; }
    el.classList.add('fading'); detailTimer = setTimeout(paint, 150);
  }

  /* ---------- sheet, error, player ---------- */
  function renderSheet() {
    const el = $('#sheet');
    if (S.mode !== 'sheet') { el.classList.remove('show'); return; }
    const { ch, p, learned, btn } = S.sheet;
    const body = learned
      ? `In the full product, this opens the ${ch.pack} page: what's included and the price.`
      : `${esc(ch.name)} is part of the ${ch.pack}, which isn't in your current package.`;
    el.innerHTML = `<div class="panel"><div class="p-art locked" style="background-image:${art(ch, p, 'thumb')}"></div><div class="p-body"><div class="eyebrow"><i class="ti ti-lock" aria-hidden="true"></i>Not in your package</div>
      <h3>${p.noInfo ? esc(ch.name) : esc(p.title)} is on ${ch.number} ${esc(ch.name)}</h3><p>${body}</p>
      <div class="row-btns"><div class="btn${btn === 0 ? ' focused' : ''}">About the ${ch.pack}</div><div class="btn${btn === 1 ? ' focused' : ''}">Back to guide</div></div></div></div>`;
    el.classList.add('show');
  }
  function renderError() {
    const el = $('#error');
    if (S.mode !== 'error') { el.classList.remove('show'); return; }
    const { btn: b, ch, p } = S.error;
    el.innerHTML = `<div class="panel"><div class="p-art" style="background-image:${art(ch, p, 'thumb')}"></div><div class="p-body"><div class="eyebrow"><i class="ti ti-alert-circle" aria-hidden="true"></i>${ch.number} ${esc(ch.name)}</div>
      <h3>Can't play this channel right now</h3><p>Check your connection, or try again in a moment.</p>
      <div class="row-btns"><div class="btn${b === 0 ? ' focused' : ''}"><i class="ti ti-refresh" aria-hidden="true"></i>Try again</div><div class="btn${b === 1 ? ' focused' : ''}">Back to guide</div></div></div></div>`;
    el.classList.add('show');
  }
  let osdNote = '', osdTimer = null;
  const OSD_MS = 5000;
  // Full-page player: details show over the stream, then hide after 5 seconds, like a real TV info banner
  function showOSD(refreshOnly) {
    const ch = S.playing, p = liveProgram(ch), el = $('#osd');
    if (refreshOnly && !el.classList.contains('show')) return;   // the clock tick only refreshes a visible banner
    const next = p.noInfo ? null : ch.programs.find((q) => q.start >= p.end);
    const access = ch.tier === 'fta' ? 'Free-to-air' : `Included in your ${ch.pack}`;
    const timeline = p.noInfo ? '<div class="pl-meta"><span>Program info unavailable</span></div>'
      : `<div class="pl-meta"><span class="live-pill">LIVE</span><span>${minsLeft(p)} min left</span><span class="dot">·</span><span>${durLabel(Math.round((p.end - p.start) / MIN))}</span></div>
         <div class="pl-bar"><span>${fmt(p.start)}</span><div class="bar"><i style="width:${progress(p)}%"></i></div><span>${fmt(p.end)}</span></div>`;
    el.innerHTML = `
      <div class="pl-top">${logoHTML(ch, 'sm')}<b>${ch.number}</b><span>${esc(ch.name)} · ${genreById[ch.genre].label}</span></div>
      <div class="pl-bottom">
        <div class="pl-title">${p.noInfo ? esc(ch.name) : esc(p.title)}</div>
        ${timeline}
        <div class="pl-synopsis">${p.noInfo ? 'Guide information for this channel isn’t available right now.' : esc(p.synopsis)}</div>
        <div class="pl-foot">
          ${next ? `<div class="pl-next"><span>Up next</span><b>${fmt(next.start)}</b>${esc(next.title)}</div>` : ''}
          ${osdNote ? `<div class="pl-next"><span>Coming up</span>${osdNote}</div>` : ''}
          <div class="d-access"><i class="ti ti-circle-check" aria-hidden="true"></i>${access}</div>
          <div class="d-action"><span class="key">OK</span>Open guide</div>
        </div>
      </div>`;
    el.classList.add('show');
    if (!refreshOnly && !(SCREEN === 'player' && S.holdOSD !== false)) { clearTimeout(osdTimer); osdTimer = setTimeout(hideOSD, OSD_MS); }
  }
  function hideOSD() { clearTimeout(osdTimer); $('#osd').classList.remove('show'); }
  function renderVideo() { $('.video-scene').style.backgroundImage = art(S.playing, liveProgram(S.playing), 'full'); }

  /* ---------- render everything ---------- */
  const inGrid = () => { const m = S.mode === 'sheet' ? S.sheet.from : S.mode === 'error' ? S.error.from : S.mode; return m === 'grid' || m === 'empty'; };
  function renderAll() {
    guide.classList.toggle('grid-mode', inGrid());
    guide.classList.toggle('hidden', S.mode === 'playing');
    updateForYouFocus(); renderChips(); renderGrid(); renderSheet(); renderError();
    if (S.mode !== 'playing') renderDetail();
  }
  let toastTimer = null;
  function toast(msg) { const t = $('.toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1500); }

  /* ---------- moving between areas ---------- */
  function toForYou() { S.mode = 'foryou'; }
  function toChips() {
    S.mode = 'chips';
    S.chip = CHIPS.findIndex((c) => c.id === S.genre);
    S.row = 0; S.win = E.base; S.anchor = now(); S.prog = null;
  }
  function toGrid() {
    if (!S.list.length) { S.mode = 'empty'; return; }
    S.mode = 'grid'; S.row = 0; S.anchor = now(); S.win = E.base; S.prog = programAt(S.list[0], S.anchor);
  }
  function tune(ch, p) {
    if (!ch.owned) { S.sheet = { btn: 0, ch, p, learned: false, from: S.mode }; S.mode = 'sheet'; return; }
    if (ch.failsOnce && !ch.failed) { ch.failed = true; S.error = { btn: 0, ch, p, from: S.mode }; S.mode = 'error'; return; }
    play(ch, p);
  }
  function play(ch, p) {
    S.playing = ch; S.mode = 'playing';
    osdNote = p && !p.noInfo && p.start > now() ? `“${esc(p.title)}” starts at ${fmt(p.start)}` : '';
    renderVideo(); renderTopbar(); renderAll(); showOSD();
  }
  function openGuide() {
    hideOSD();
    S.fyItems = buildForYou(); renderForYou(); S.fy = 0;
    toForYou(); renderAll();
  }

  /* ---------- key handling per area ---------- */
  const handlers = {
    foryou(k) {
      if (k === 'left') { if (S.fy > 0) S.fy--; }
      else if (k === 'right') { if (S.fy < S.fyItems.length - 1) S.fy++; }
      else if (k === 'down') toChips();
      else if (k === 'ok') { const x = S.fyItems[S.fy]; tune(x.c, x.p); }
      else if (k === 'back') play(S.playing, null);
    },
    chips(k) {
      if (k === 'left') { if (S.chip > 0) { S.chip--; previewChip(); } }
      else if (k === 'right') { if (S.chip < CHIPS.length - 1) { S.chip++; previewChip(); } }
      else if (k === 'ok' || k === 'down') {
        const c = CHIPS[S.chip];
        if (c.type === 'mine') { if (k === 'ok') { S.mine = !S.mine; resetGrid(); } else toGrid(); }
        else { if (c.id !== S.genre) applyGenre(c.id); toGrid(); }
      }
      else if (k === 'up' || k === 'back') { clearTimeout(chipTimer); toForYou(); }
    },
    grid(k) {
      const ch = S.list[S.row];
      if (k === 'up') { if (S.row === 0) return toChips(); S.row--; S.prog = programAt(S.list[S.row], S.anchor); ensureVisible(S.prog); }
      else if (k === 'down') { if (S.row >= S.list.length - 1) return; S.row++; S.prog = programAt(S.list[S.row], S.anchor); ensureVisible(S.prog); }
      else if (k === 'right') {
        if (S.prog.noInfo) return toast('No guide info for this channel');
        const l = navigable(ch), i = l.indexOf(S.prog);
        if (i < 0 || i >= l.length - 1) return toast('End of guide');
        S.prog = l[i + 1]; S.anchor = S.prog.start + MIN; ensureVisible(S.prog, true);
      }
      else if (k === 'left') {
        if (S.prog.start <= now()) return;                      // the live column is the guide's left edge (no catch-up)
        const l = navigable(ch), i = l.indexOf(S.prog);
        S.prog = l[i - 1]; S.anchor = Math.max(S.prog.start, now()) + MIN; ensureVisible(S.prog, true);
      }
      else if (k === 'ok') tune(ch, S.prog);
      else if (k === 'back') toChips();                        // Back: up one level, grid back to the top
    },
    empty(k) {
      if (k === 'ok') { S.mine = false; resetGrid(); toGrid(); }
      else if (k === 'up' || k === 'back') toChips();
    },
    sheet(k) {
      if (k === 'left' || k === 'right') S.sheet.btn = 1 - S.sheet.btn;
      else if (k === 'ok' && S.sheet.btn === 0) S.sheet.learned = true;
      else if (k === 'ok' || k === 'back') S.mode = S.sheet.from;
    },
    error(k) {
      if (k === 'left' || k === 'right') S.error.btn = 1 - S.error.btn;
      else if (k === 'ok' && S.error.btn === 0) play(S.error.ch, S.error.p);
      else if (k === 'ok' || k === 'back') S.mode = S.error.from;
    },
    playing(k) {
      const shown = $('#osd').classList.contains('show');
      if (k === 'ok' && shown) openGuide();      // details showing: OK opens the guide
      else if (k === 'back' && shown) hideOSD(); // Back dismisses the details
      else showOSD();                            // any other press brings the details back for 5 seconds
    },
  };

  const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'ok', ' ': 'ok', Escape: 'back', Backspace: 'back' };
  let pressStart = 0, lastMove = 0;
  addEventListener('keydown', (e) => {
    if (e.key === 'h' || e.key === 'H') { $('#legend').classList.toggle('hidden'); return; }
    const k = KEYS[e.key]; if (!k) return;
    e.preventDefault();
    const t = performance.now();
    if (!e.repeat) pressStart = t;
    else {                                                     // hold: 1 step, pause 400ms, then ~8 steps/second
      if (k === 'ok' || k === 'back' || t - pressStart < 400 || t - lastMove < 125) return;
    }
    lastMove = t;
    S.holdOSD = false;
    const h = handlers[S.mode]; if (!h) return;
    const before = S.mode;
    h(k);
    if (S.mode !== 'playing' || before !== 'playing') renderAll();
  });
  // No mouse handlers anywhere: clicks do nothing, true to the brief. A click still gives the page keyboard focus when embedded.
  addEventListener('wheel', (e) => e.preventDefault(), { passive: false });

  /* ---------- clock tick: live progress, ended programs ---------- */
  function tick() {
    renderTopbar();
    for (const el of rowEls.values()) updateRowLive(el);
    if (S.prog && S.prog.end <= now()) S.prog = programAt(S.list[S.row], now());   // focused program ended: move to what's on now
    const ended = S.fyItems.some((x) => x.p.end <= now());
    if (ended && S.mode !== 'foryou') { S.fyItems = buildForYou(); renderForYou(); }   // never reshuffle under the user's focus
    else document.querySelectorAll('.fy-card').forEach((c, i) => {
      const x = S.fyItems[i]; c.querySelector('.fy-progress i').style.width = progress(x.p) + '%'; c.querySelector('.left').textContent = minsLeft(x.p) + ' min left';
    });
    if (S.mode !== 'playing') { renderGrid(); renderDetail(true); } else { renderVideo(); showOSD(true); }
  }

  /* ---------- skeleton + boot ---------- */
  function buildSkeleton() {
    const b = [[96, 126, 320, 40], [96, 184, 760, 60], [96, 262, 520, 32], [96, 312, 900, 30], [96, 360, 420, 36], [96, 404, 300, 32]];
    for (let i = 0; i < 6; i++) b.push([96 + i * 301, 452, 277, 156]);
    for (let i = 0; i < 8; i++) b.push([96 + i * 190, 636, 170, 56]);
    for (let r = 0; r < 3; r++) { b.push([96, 752 + r * 96, 260, 84]); b.push([368, 752 + r * 96, 360 + (r % 3) * 140, 84]); b.push([368 + 372 + (r % 3) * 140, 752 + r * 96, 560, 84]); }
    $('#skeleton').innerHTML = b.map(([x, y, w, h]) => `<div class="sk" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>`).join('');
  }

  /* ---------- direct links to a screen (for design hand-off and screenshots) ----------
     ?screen=player | grid | filters | locked | empty | error    &legend=0 hides the key legend
     A linked screen holds still: the player keeps its details on screen. */
  const params = new URLSearchParams(location.search);
  const SCREEN = params.get('screen');
  if (params.get('legend') === '0') $('#legend').classList.add('hidden');
  function openScreen(name) {
    if (name === 'player') { const x = S.fyItems[0]; play(x.c, x.p); clearTimeout(osdTimer); return; }
    if (name === 'filters') { toChips(); S.chip = CHIPS.findIndex((c) => c.id === 'sports'); applyGenre('sports'); }
    else if (name === 'grid') { applyGenre('sports'); toGrid(); S.row = 2; S.prog = programAt(S.list[2], now()); }
    else if (name === 'locked') {
      applyGenre('sports'); toGrid();
      S.row = S.list.findIndex((c) => !c.owned); S.prog = programAt(S.list[S.row], now());
      tune(S.list[S.row], S.prog);
    }
    else if (name === 'empty') { S.mine = true; applyGenre('music'); toChips(); S.chip = CHIPS.findIndex((c) => c.id === 'music'); S.mode = 'empty'; }
    else if (name === 'error') {
      const ch = E.channels.find((c) => c.failsOnce); applyGenre('recent'); toGrid();
      S.row = S.list.indexOf(ch); S.prog = programAt(ch, now()); tune(ch, S.prog);
    }
    detailKey = null; renderAll();
  }

  S.list = listFor(S.genre);
  buildTimeHeader(); buildSkeleton();
  S.fyItems = buildForYou(); renderForYou();
  renderVideo(); renderTopbar(); renderAll();
  setTimeout(() => {
    guide.classList.remove('loading'); S.mode = 'foryou'; detailKey = null; renderAll();
    if (SCREEN) openScreen(SCREEN);
  }, SCREEN ? 0 : 900);
  setInterval(tick, 15000);
})();
