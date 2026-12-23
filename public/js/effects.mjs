// "Parallel" effects: particles leaving the sentence towards the 5 panels, panels that light up when their part
// arrives, and counters that roll. Pure presentation — the numbers shown are the measured ones.
const NS = 'http://www.w3.org/2000/svg';
let svg;
const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function layer() {
  if (svg && svg.isConnected) return svg;
  svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'fx');
  svg.setAttribute('aria-hidden', 'true');
  document.body.append(svg);
  return svg;
}

// shoots "comets" from the origin to every target; returns nothing (each target lights up on arrival via lightUp)
export function burst(origin, targets, colors = ['#a78bfa', '#22d3ee', '#f472b6', '#fbbf24', '#34d399']) {
  if (!origin || reducedMotion()) return;
  const s = layer();
  const W = window.innerWidth, H = window.innerHeight;
  s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const o = origin.getBoundingClientRect();
  if (o.bottom < 0 || o.top > H) return;
  targets.forEach((target, i) => {
    if (!target) return;
    const a = target.getBoundingClientRect();
    if (a.bottom < 0 || a.top > H || a.width === 0) return;
    const sideways = a.left > o.right - 20;
    const x0 = sideways ? o.right - 6 : o.left + o.width / 2, y0 = sideways ? o.top + o.height * 0.5 : o.bottom - 6;
    const x1 = sideways ? a.left + 10 : a.left + a.width / 2, y1 = sideways ? a.top + Math.min(40, a.height / 2) : a.top + 8;
    const dx = x1 - x0;
    const d = sideways ? `M${x0} ${y0}C${x0 + dx * 0.45} ${y0} ${x1 - dx * 0.45} ${y1} ${x1} ${y1}` : `M${x0} ${y0}C${x0} ${y0 + 80} ${x1} ${y1 - 80} ${x1} ${y1}`;
    const color = colors[i % colors.length];
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d); p.setAttribute('class', 'fx-trail'); p.setAttribute('stroke', color);
    s.append(p);
    const L = p.getTotalLength();
    p.style.strokeDasharray = `${L}`; p.style.strokeDashoffset = `${L}`;
    p.animate([{ strokeDashoffset: L, opacity: 0.9 }, { strokeDashoffset: 0, opacity: 0.55 }, { strokeDashoffset: -L, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.3,.7,.2,1)', delay: i * 40 }).onfinish = () => p.remove();
    for (let k = 0; k < 3; k++) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', String(3.2 - k * 0.8)); c.setAttribute('fill', color); c.setAttribute('class', 'fx-comet');
      s.append(c);
      const t0 = performance.now() + i * 40 + k * 70, dur = 620;
      const move = (t) => {
        const q = Math.min(1, Math.max(0, (t - t0) / dur));
        const e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
        const pt = p.isConnected ? p.getPointAtLength(e * L) : { x: x1, y: y1 };
        c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y);
        c.setAttribute('opacity', String(q >= 1 ? 0 : 0.95 - k * 0.25));
        if (q < 1) requestAnimationFrame(move); else c.remove();
      };
      requestAnimationFrame(move);
    }
  });
}

// re-adds the class so the CSS animation restarts (default class: 'received')
export function lightUp(el, className = 'received') {
  if (!el) return;
  el.classList.remove(className); void el.offsetWidth; el.classList.add(className);
  clearTimeout(el._litT); el._litT = setTimeout(() => el.classList.remove(className), 1300);
}

// counts up from the value stored in data-v to `to`, formatting with `format`
export function rollTo(el, to, { ms = 520, format = (v) => String(Math.round(v)) } = {}) {
  if (!el) return;
  const from = +(el.dataset.v || 0);
  el.dataset.v = String(to);
  if (reducedMotion() || from === to) { el.textContent = format(to); return; }
  const t0 = performance.now();
  const step = (t) => {
    const q = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - q, 3);
    el.textContent = format(from + (to - from) * e);
    if (q < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
