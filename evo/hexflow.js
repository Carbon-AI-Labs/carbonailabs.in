// Carbon hex-node flow (from the approved Carbon UI template), recoloured Electric Blue for Evo
// and toned down: larger, sparser hexes and softer light, so it registers without competing with lesson text.
// Tune per page with data attributes on <body>: data-hex-size (px radius), data-hex-strength (0-1 multiplier).
(() => {
  const w = window, doc = document, reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ink = '200,205,220', acc = '61,139,255', glow = '61,139,255';
  let strength = 0, fillMax = 0, haze = 0;
  const tune = () => { const k = Number(doc.body.dataset.hexStrength || 1); strength = 0.10 * k; fillMax = 0.16 * k; haze = 0.10 * k; };
  const c = doc.createElement('canvas'); c.className = 'cg-hex'; c.setAttribute('aria-hidden', 'true'); doc.body.appendChild(c);
  const ctx = c.getContext('2d'); if (!ctx) return;
  let wd = 0, ht = 0, run = false, raf = 0, last = 0; const dpr = Math.min(w.devicePixelRatio || 1, 2), t0 = performance.now();
  const size = () => { wd = Math.max(1, w.innerWidth); ht = Math.max(1, w.innerHeight); c.width = Math.round(wd * dpr); c.height = Math.round(ht * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const hex = (cx, cy, r) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 90); i ? ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)) : ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } ctx.closePath(); };
  const flows = t => { const m = Math.max(wd, ht); return [
    [wd * (0.28 + 0.22 * Math.sin(t * 0.00031)), ht * (0.42 + 0.30 * Math.cos(t * 0.00023)), m * 0.30],
    [wd * (0.74 + 0.20 * Math.cos(t * 0.00027 + 1.3)), ht * (0.72 + 0.22 * Math.sin(t * 0.00019 + 2.1)), m * 0.26]]; };
  function draw(t) {
    tune(); ctx.clearRect(0, 0, wd, ht);
    const small = wd < 600, R = Number(doc.body.dataset.hexSize) || (small ? 30 : 38), hw = Math.sqrt(3) * R, vh = 1.5 * R, fl = flows(t);
    const ox = small ? wd * (0.62 + 0.18 * Math.sin(t * 0.00008)) : wd * (0.78 + 0.08 * Math.sin(t * 0.00008));
    const oy = small ? Math.min(ht, 700) * (0.38 + 0.1 * Math.cos(t * 0.00007)) : ht * (0.3 + 0.12 * Math.cos(t * 0.00007));
    const diag = small ? 640 : Math.sqrt(wd * wd + ht * ht);
    for (const [fx, fy, fr] of fl) { const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, fr); g.addColorStop(0, `rgba(${glow},${haze})`); g.addColorStop(1, `rgba(${glow},0)`); ctx.fillStyle = g; ctx.fillRect(fx - fr, fy - fr, fr * 2, fr * 2); }
    ctx.lineWidth = 1;
    for (let row = -1, cy = -vh; cy < ht + vh; row++, cy += vh) for (let cx = (row % 2 ? hw / 2 : 0) - hw; cx < wd + hw; cx += hw) {
      const dx = cx - ox, dy = cy - oy, d = Math.sqrt(dx * dx + dy * dy);
      const wv = Math.sin(d * 0.014 - t * 0.0011), fall = Math.max(0, 1 - d / (diag * 0.85)), lift = Math.max(0, wv);
      hex(cx, cy - lift * 3, R * (0.9 + 0.06 * wv));
      let lit = 0; for (const [fx, fy, fr] of fl) { const ex = (cx - fx) / fr, ey = (cy - fy) / fr; lit += Math.exp(-3 * (ex * ex + ey * ey)); }
      lit = Math.min(1, lit * (0.75 + 0.25 * lift) + (wv > 0.6 ? (wv - 0.6) * 0.5 * fall : 0));
      if (lit > 0.03) { ctx.fillStyle = `rgba(${glow},${(fillMax * lit).toFixed(3)})`; ctx.fill(); }
      ctx.strokeStyle = `rgba(${ink},${(strength * fall * (0.22 + 0.78 * lift)).toFixed(3)})`; ctx.stroke();
      if (wv > 0.85 && fall > 0.25) { ctx.strokeStyle = `rgba(${acc},${(strength * 1.6 * fall * (wv - 0.85) / 0.15).toFixed(3)})`; ctx.stroke(); }
    }
  }
  const loop = now => { if (!run) return; if (now - last > 40) { draw(now - t0); last = now; } raf = requestAnimationFrame(loop); };
  const start = () => { if (run || reduce) return; run = true; raf = requestAnimationFrame(loop); }, stop = () => { run = false; cancelAnimationFrame(raf); };
  size(); draw(9000);
  w.addEventListener('hashchange', () => setTimeout(() => draw(performance.now() - t0), 0)); let lw = wd, lh = ht;
  w.addEventListener('resize', () => { if (Math.abs(w.innerWidth - lw) < 2 && Math.abs(w.innerHeight - lh) < 80) return; lw = w.innerWidth; lh = w.innerHeight; size(); draw(performance.now() - t0); });
  doc.addEventListener('visibilitychange', () => doc.hidden ? stop() : start()); start();
})();
