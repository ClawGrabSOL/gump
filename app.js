(function () {
  const CA = 'GUMP1111111111111111111111111111111111111111';

  // ---- toast ----
  const toast = document.getElementById('copyToast');
  let toastT;
  function showToast(msg){
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('show'), 1600);
  }
  function copyText(text){
    if (navigator.clipboard && window.isSecureContext !== false){
      navigator.clipboard.writeText(text).then(
        () => showToast('Copied to clipboard'),
        () => fallback(text)
      );
    } else fallback(text);
  }
  function fallback(text){
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); showToast('Copied to clipboard'); }
    catch { showToast('Copy failed'); }
    document.body.removeChild(ta);
  }
  ['copy-ca-btn','copy-ca-btn-m'].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.addEventListener('click', () => copyText(CA));
  });
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy || CA));
  });

  // ---- mobile nav ----
  const toggle = document.getElementById('navToggle');
  const mobile = document.getElementById('navMobile');
  if (toggle && mobile){
    toggle.addEventListener('click', () => {
      const open = mobile.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobile.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      mobile.classList.remove('open');
      toggle.setAttribute('aria-expanded','false');
    }));
  }

  // ---- year ----
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  // ---- format helpers ----
  function fmt(n, d){
    return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function nowTime(){
    return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  // ---- mock spot gold price + sparkline ----
  let spot = 2387.42 + (Math.random() - 0.5) * 4;
  let openVal = spot - (Math.random() - 0.3) * 3;
  const history = [];
  for (let i = 0; i < 40; i++) {
    history.push(openVal + (Math.random() - 0.5) * 5);
  }

  function renderSpot(){
    const change = spot - openVal;
    const pct = (change / openVal) * 100;
    const sign = change >= 0 ? '+' : '';
    const cls = change >= 0 ? 'gain' : 'loss';

    const el = document.getElementById('spotPrice');
    if (el) el.textContent = '$' + fmt(spot, 2);
    const change_el = document.getElementById('spotChange');
    if (change_el) {
      change_el.textContent = sign + fmt(change, 2) + ' (' + sign + pct.toFixed(2) + '%)';
      change_el.className = 'qc-price-change ' + cls;
    }
    const oz = document.getElementById('metaOz');
    if (oz) oz.textContent = '$' + fmt(spot, 2);
    const gram = document.getElementById('metaGram');
    if (gram) gram.textContent = '$' + fmt(spot / 31.1035, 2);
    const t = document.getElementById('metaTime');
    if (t) t.textContent = nowTime();
    const cardSpot = document.getElementById('cardSpot');
    if (cardSpot) cardSpot.textContent = '$' + fmt(spot, 2);
    const topSpot = document.getElementById('topSpot');
    if (topSpot) topSpot.textContent = '$' + fmt(spot, 0);

    drawSpark();
  }

  function drawSpark(){
    const line = document.getElementById('sparkLine');
    const area = document.getElementById('sparkArea');
    if (!line || !area) return;
    const W = 320, H = 80, pad = 6;
    const min = Math.min(...history);
    const max = Math.max(...history);
    const range = (max - min) || 1;
    const pts = history.map((v, i) => {
      const x = pad + (i / (history.length - 1)) * (W - pad * 2);
      const y = H - pad - ((v - min) / range) * (H - pad * 2);
      return [x, y];
    });
    const d = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    line.setAttribute('d', d);
    const last = pts[pts.length - 1];
    const first = pts[0];
    area.setAttribute('d', d + ' L' + last[0].toFixed(1) + ' ' + (H - pad) + ' L' + first[0].toFixed(1) + ' ' + (H - pad) + ' Z');
  }

  renderSpot();
  setInterval(() => {
    spot += (Math.random() - 0.5) * 1.6;
    history.shift();
    history.push(spot);
    renderSpot();
  }, 2800);

  // ---- key figures ----
  const kfHolders = document.getElementById('kfHolders');
  if (kfHolders) kfHolders.textContent = (1480 + Math.floor(Math.random() * 220)).toLocaleString();
  const kfDist = document.getElementById('kfDistributed');
  if (kfDist) kfDist.textContent = '$' + (9200 + Math.random() * 1500).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  // ---- cycle countdown ----
  const CYCLE_SEC = 120;
  let secs = Math.floor(Math.random() * CYCLE_SEC);
  function pad(n){ return String(n).padStart(2, '0'); }
  function tickCycle(){
    secs--;
    if (secs < 0){ secs = CYCLE_SEC - 1; pushDistribution(); }
    const m = Math.floor(secs / 60), s = secs % 60;
    const el = document.getElementById('cycleCounter');
    if (el) el.textContent = pad(m) + ':' + pad(s);
  }
  setInterval(tickCycle, 1000); tickCycle();

  // ---- mock distribution feed ----
  function randWallet(){
    const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    let s = '';
    for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
    let s2 = '';
    for (let i = 0; i < 4; i++) s2 += chars[Math.floor(Math.random() * chars.length)];
    return s + '...' + s2;
  }
  function randTx(){
    const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    let s = '';
    for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s + '...';
  }

  const distRows = document.getElementById('distRows');
  let recipients = 0;
  let budget = 0;
  function pushDistribution(){
    if (!distRows) return;
    if (distRows.querySelector('.muted')) distRows.innerHTML = '';
    const batch = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < batch; i++){
      const usd = Math.random() * 0.18 + 0.02;
      const grams = (usd / spot) * 31.1035;
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + nowTime() + '</td>' +
        '<td><code>' + randWallet() + '</code></td>' +
        '<td>XAU <span style="color:var(--ink-3)">· spot gold</span></td>' +
        '<td style="text-align:right;font-variant-numeric:tabular-nums;font-weight:600;color:var(--gold)">$' + usd.toFixed(4) + ' <span style="color:var(--ink-3);font-weight:500">/ ' + grams.toFixed(4) + 'g</span></td>' +
        '<td><a href="https://solscan.io" target="_blank" rel="noopener">' + randTx() + '</a></td>';
      distRows.insertBefore(tr, distRows.firstChild);
      recipients++;
      budget += usd;
    }
    while (distRows.rows.length > 12) distRows.removeChild(distRows.lastChild);
    const r = document.getElementById('distRecipients'); if (r) r.textContent = recipients.toLocaleString();
    const b = document.getElementById('distBudget'); if (b) b.textContent = '$' + budget.toFixed(2);
    const l = document.getElementById('distLast'); if (l) l.textContent = nowTime();
  }
  setTimeout(pushDistribution, 600);

  // ---- reveal on scroll ----
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window && !reduced){
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  // ---- interactive background (drifting gold orbs + spotlight) ----
  const canvas = document.getElementById('fxCanvas');
  const spotEl = document.getElementById('fxSpot');
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (isTouch) document.body.classList.add('is-touch');

  if (canvas && !reduced){
    const ctx = canvas.getContext('2d');
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };

    function resize(){
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const PALETTE = [
      [255, 225, 168],
      [255, 198, 107],
      [243, 200, 118],
      [179, 129, 31],
      [246, 236, 214],
    ];
    function rand(min, max){ return min + Math.random() * (max - min); }
    function makeOrbs(){
      const area = Math.max(window.innerWidth, 1) * Math.max(window.innerHeight, 1);
      const count = Math.min(10, Math.max(6, Math.round(area / 180000)));
      const orbs = [];
      for (let i = 0; i < count; i++){
        const c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
        const r = rand(200, 380);
        orbs.push({
          x: rand(0, window.innerWidth),
          y: rand(0, window.innerHeight * 1.4),
          r,
          vx: rand(-0.18, 0.18),
          vy: rand(-0.13, 0.13),
          color: c,
          alpha: rand(0.08, 0.16),
          phase: rand(0, Math.PI * 2),
          freq: rand(0.0005, 0.0011),
        });
      }
      return orbs;
    }
    let orbs = makeOrbs();

    function draw(t){
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'screen';
      for (let o of orbs){
        o.x += o.vx + Math.sin(t * o.freq + o.phase) * 0.4;
        o.y += o.vy + Math.cos(t * o.freq * 1.1 + o.phase) * 0.3;
        if (pointer.active){
          const dx = pointer.x - o.x, dy = pointer.y - o.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 600 * 600 && d2 > 1){
            const f = 0.0006 * (1 - Math.sqrt(d2) / 600);
            o.vx += dx * f; o.vy += dy * f;
          }
        }
        o.vx *= 0.992; o.vy *= 0.992;
        o.vx = Math.max(-0.9, Math.min(0.9, o.vx));
        o.vy = Math.max(-0.7, Math.min(0.7, o.vy));
        const m = o.r;
        if (o.x < -m) o.x = w + m;
        if (o.x > w + m) o.x = -m;
        if (o.y < -m) o.y = h + m;
        if (o.y > h + m) o.y = -m;
        const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        const [r, g, b] = o.color;
        grad.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',' + o.alpha + ')');
        grad.addColorStop(0.35, 'rgba(' + r + ',' + g + ',' + b + ',' + (o.alpha * 0.45) + ')');
        grad.addColorStop(0.7,  'rgba(' + r + ',' + g + ',' + b + ',' + (o.alpha * 0.12) + ')');
        grad.addColorStop(1,    'rgba(' + r + ',' + g + ',' + b + ',0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      requestAnimationFrame(draw);
    }

    function onResize(){ resize(); orbs = makeOrbs(); }
    window.addEventListener('resize', onResize, { passive: true });
    resize();
    requestAnimationFrame(draw);

    if (!isTouch && spotEl){
      window.addEventListener('pointermove', (e) => {
        pointer.tx = e.clientX; pointer.ty = e.clientY; pointer.active = true;
        spotEl.style.left = e.clientX + 'px';
        spotEl.style.top = e.clientY + 'px';
        spotEl.style.opacity = '1';
      }, { passive: true });
      window.addEventListener('pointerleave', () => {
        pointer.active = false;
        spotEl.style.opacity = '0';
      });
      spotEl.style.opacity = '0';
    }
  } else if (spotEl) {
    spotEl.style.display = 'none';
  }
})();
