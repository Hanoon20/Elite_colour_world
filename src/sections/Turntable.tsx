import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Pause, Play, Rotate3d, Volume2, VolumeX } from 'lucide-react';
import type { Stage } from '../three/viewer.js';
import { click, wakeSound } from '../lib/feedback.ts';

const AUTO = 0.32; // radians per second, one turn in about 20 seconds
const NOTCH = Math.PI / 12; // one click for every 15° turned by hand
const SOUND = 'ecw-360-sound';
const soundWanted = () => { try { return localStorage.getItem(SOUND) !== 'off'; } catch { return true; } };
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const degrees = (a: number) => Math.round(((a * 180 / Math.PI) % 360 + 360) % 360) % 360;

/** 360° view of the hero set. A still picture shows first and stays if 3D is not possible. */
export default function Turntable() {
  const view = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(() => !reduced());
  const [turned, setTurned] = useState(false);
  const [deg, setDeg] = useState(0);
  const [sound, setSound] = useState(soundWanted);
  const turn = useRef({ angle: 0, speed: 0, playing, restUntil: 0, drag: null as null | { x: number; at: number }, kick: () => {}, sound, notch: 0, clicked: 0 });

  /** Sound and vibration as the view passes each notch; never for the idle spin. */
  const feel = (always = false) => {
    const s = turn.current, notch = Math.floor(s.angle / NOTCH), now = performance.now();
    if (!always && (notch === s.notch || now - s.clicked < 45)) return;
    s.notch = notch; s.clicked = now;
    if (s.sound) click();
  };
  const toggleSound = () => {
    const on = !sound;
    setSound(on); turn.current.sound = on;
    try { localStorage.setItem(SOUND, on ? 'on' : 'off'); } catch { /* storage blocked: lasts until reload */ }
    if (on) { wakeSound(); window.setTimeout(click, 60); } // let the visitor hear it come back
  };

  useEffect(() => { turn.current.playing = playing; turn.current.restUntil = 0; turn.current.kick(); }, [playing]);

  useEffect(() => {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const host = view.current!, s = turn.current;
    let stage: Stage | undefined, gone = false, frame = 0, last = 0, seen = true;
    const tick = (now: number) => {
      frame = 0;
      const free = !s.drag && !s.speed;
      if (free && s.playing && now - last < 31) return s.kick(); // idle spin runs at 30 fps
      const dt = Math.min(0.06, (now - last) / 1000); last = now;
      if (!s.drag) {
        if (s.speed) { s.angle += s.speed * dt; feel(); s.speed *= 0.05 ** dt; if (Math.abs(s.speed) < 0.08) s.speed = 0; }
        else if (s.playing && now > s.restUntil) s.angle += AUTO * dt;
      }
      stage!.draw(s.angle);
      if (s.playing || s.speed) s.kick();
    };
    s.kick = () => { if (!frame && stage && seen && !document.hidden) frame = requestAnimationFrame(tick); };
    const size = new ResizeObserver(() => { if (stage && host.clientWidth) { stage.resize(host.clientWidth, host.clientHeight); stage.draw(s.angle); } });
    const sight = new IntersectionObserver(([e]) => { seen = e.isIntersecting; s.kick(); });
    const awake = () => s.kick();
    const load = async () => {
      try {
        const { createStage } = await import('../three/viewer.js');
        if (gone) return;
        stage = createStage(host);
        stage.canvas.addEventListener('webglcontextlost', () => setReady(false));
        stage.canvas.addEventListener('webglcontextrestored', () => { setReady(true); s.kick(); });
        stage.resize(host.clientWidth, host.clientHeight); stage.draw(s.angle);
        size.observe(host); sight.observe(host); document.addEventListener('visibilitychange', awake);
        s.restUntil = performance.now() + 1200; setReady(true); s.kick();
      } catch (error) { console.info('3D view not available, showing the picture.', error); }
    };
    const wait = window.setTimeout(load, 500); // let the page paint first
    return () => { gone = true; clearTimeout(wait); cancelAnimationFrame(frame); s.kick = () => {}; size.disconnect(); sight.disconnect(); document.removeEventListener('visibilitychange', awake); stage?.dispose(); };
  }, []);

  const down = (e: PointerEvent) => {
    if (!ready || e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    wakeSound();
    Object.assign(turn.current, { drag: { x: e.clientX, at: e.timeStamp }, speed: 0, notch: Math.floor(turn.current.angle / NOTCH) });
  };
  const move = (e: PointerEvent) => {
    const s = turn.current;
    if (!s.drag || e.clientX === s.drag.x) return;
    const by = (e.clientX - s.drag.x) / e.currentTarget.clientWidth * Math.PI * 1.8;
    s.angle += by; s.speed = Math.max(-7, Math.min(7, by / Math.max((e.timeStamp - s.drag.at) / 1000, 0.008)));
    s.drag = { x: e.clientX, at: e.timeStamp }; feel(); setTurned(true); s.kick();
  };
  const up = (e: PointerEvent) => {
    const s = turn.current;
    if (!s.drag) return;
    wakeSound(); // on a phone the first lift of the finger is what allows sound
    // no throw if the finger stopped first, or if the swipe turned into a page scroll
    if (reduced() || e.type === 'pointercancel' || e.timeStamp - s.drag.at > 90) s.speed = 0;
    s.drag = null; s.restUntil = performance.now() + 2500; setDeg(degrees(s.angle)); s.kick();
  };
  const key = (e: KeyboardEvent) => {
    const s = turn.current, step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (!step && e.key !== 'Home') return;
    e.preventDefault();
    wakeSound();
    s.angle = step ? s.angle + step * Math.PI / 12 : 0; s.speed = 0; s.restUntil = performance.now() + 4000;
    setDeg(degrees(s.angle)); setTurned(true); feel(true); s.kick();
  };

  return (
    <div className={ready ? 'turntable ready' : 'turntable'}>
      <img src="/images/hero/stage-2.webp" alt={ready ? '' : 'Electric drill, paint bucket, Nippon Pylox and Würth spray paint cans, chainsaw and safety helmet on a turntable'} width={1500} height={1100} fetchPriority="high" />
      <div ref={view} className="turn-view" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
        {...(ready ? { role: 'slider', tabIndex: 0, 'aria-label': 'Turn the 3D view of tools and paint', 'aria-valuemin': 0, 'aria-valuemax': 359, 'aria-valuenow': deg, 'aria-valuetext': `${deg} degrees` } : { 'aria-hidden': true })} />
      {ready && (
        <>
          <p className={turned ? 'turn-hint gone' : 'turn-hint'} aria-hidden><Rotate3d size={18} />360° view. Drag to turn</p>
          <button type="button" className="turn-play" aria-label={playing ? 'Stop rotation' : 'Start rotation'} onClick={() => setPlaying((p) => !p)}>{playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}</button>
          <button type="button" className="turn-play turn-sound" aria-label={sound ? 'Turn off sound and vibration' : 'Turn on sound and vibration'} onClick={toggleSound}>{sound ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}</button>
        </>
      )}
    </div>
  );
}
