// Voice: microphone (browser Web Speech API, live partials) and "Simulate speech", which emits partials word by
// word through the SAME microphone path (onText(final, partial)).
export const SR = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;

export function errorMessage(err) {
  return ({
    'not-allowed': 'Microphone access is blocked. Allow it in your browser’s site settings and try again, or use Simulate speech.',
    'service-not-allowed': 'Speech recognition is disabled in this browser. Try Chrome, Edge, or Safari, or use Simulate speech.',
    'audio-capture': 'No microphone found. Connect one or use Simulate speech.',
    network: 'Speech recognition requires an internet connection. Try again or use Simulate speech.',
    'language-not-supported': 'Speech recognition in this language is unavailable in this browser.',
  })[err] || `The microphone stopped (${err}). Try again or use Simulate speech.`;
}

// onState receives ('error', message) | ('listening') | ('stopped', message | null).
export function createMicrophone({ onText, onState, onLevel }) {
  const M = { isOn: false, rec: null, fatal: false, previous: '', session: '', meter: null };

  async function startMeter() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (!M.isOn) { stream.getTracks().forEach((t) => t.stop()); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      const src = ac.createMediaStreamSource(stream);
      const an = ac.createAnalyser(); an.fftSize = 512;
      src.connect(an);
      const buf = new Uint8Array(an.fftSize);
      let raf;
      const loop = () => {
        an.getByteTimeDomainData(buf);
        let s = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; s += v * v; }
        onLevel && onLevel(Math.min(1, Math.sqrt(s / buf.length) * 4.2));
        raf = requestAnimationFrame(loop);
      };
      loop();
      M.meter = { stop() { cancelAnimationFrame(raf); stream.getTracks().forEach((t) => t.stop()); ac.close().catch(() => {}); } };
    } catch { /* no meter: carry on with recognition only */ }
  }

  function start() {
    if (M.isOn) return stop();
    if (!SR) { onState('error', 'This browser doesn’t support speech recognition. Try Chrome, Edge, or Safari. You can also simulate speech or type below.'); return false; }
    if (!window.isSecureContext) { onState('error', 'The microphone only works on a secure connection (https).'); return false; }
    let rec;
    try { rec = new SR(); } catch { onState('error', 'I couldn\'t start voice recognition on this browser.'); return false; }
    rec.lang = 'id-ID'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    rec.onstart = () => { if (M.rec === rec) onState('listening'); };
    rec.onresult = (e) => {
      if (M.rec !== rec) return;
      let fin = '', partial = '';
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) fin += r[0].transcript + ' '; else partial += r[0].transcript;
      }
      M.session = fin;
      onText((M.previous + ' ' + fin).replace(/\s+/g, ' ').trim(), partial.trim());
    };
    rec.onerror = (e) => {
      if (M.rec !== rec) return;
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      M.fatal = true;
      onState('error', errorMessage(e.error));
      stop(true);
    };
    rec.onend = () => {
      if (M.rec !== rec) return;
      M.previous = (M.previous + ' ' + M.session).replace(/\s+/g, ' ').trim(); M.session = '';
      if (M.isOn && !M.fatal) { try { rec.start(); } catch { stop(true); } }
    };
    Object.assign(M, { isOn: true, rec, fatal: false, previous: '', session: '' });
    try { rec.start(); } catch { M.fatal = true; onState('error', 'Could not connect the microphone in this browser.'); stop(true); return false; }
    startMeter();
    return true;
  }

  function stop(silent) {
    const rec = M.rec;
    M.isOn = false; M.rec = null;
    if (M.meter) { M.meter.stop(); M.meter = null; }
    try { rec && rec.stop(); } catch { /* already stopped */ }
    onLevel && onLevel(0);
    onState('stopped', silent ? null : 'Microphone\'s off.');
  }

  return { start, stop, get isOn() { return M.isOn; } };
}

// Simulated speech: word-by-word partials, finals at every end of sentence (like the real recognizer).
export function simulateSpeech(text, { onText, onLevel, onEnd, speed = 1 }) {
  const sentences = String(text).match(/[^.!?]+[.!?]*/g) || [text];
  let f = 0, w = 0, final = '', timer = null, stopped = false, paused = false;
  const words = () => sentences[f].trim().split(/\s+/);
  function step() {
    if (stopped || paused) return;
    if (f >= sentences.length) { onLevel && onLevel(0); onEnd && onEnd(); return; }
    const P = words();
    w++;
    const partial = P.slice(0, w).join(' ');
    const last = P[w - 1] || '';
    onLevel && onLevel(0.35 + Math.random() * 0.55);
    if (w >= P.length) {
      final = (final + ' ' + partial).trim();
      onText(final, '');
      f++; w = 0;
      timer = setTimeout(step, 520 / speed);
      return;
    }
    onText(final, partial);
    const extra = /[,;:]$/.test(last) ? 230 : 0;
    timer = setTimeout(step, (190 + extra + Math.random() * 60) / speed);
    setTimeout(() => { if (!stopped) onLevel && onLevel(0.12); }, 110 / speed);
  }
  timer = setTimeout(step, 250);
  return {
    stop() { stopped = true; clearTimeout(timer); onLevel && onLevel(0); },
    pause() { paused = true; clearTimeout(timer); },
    resume() { if (stopped || !paused) return; paused = false; timer = setTimeout(step, 200); },
    get active() { return !stopped && f < sentences.length; },
  };
}
