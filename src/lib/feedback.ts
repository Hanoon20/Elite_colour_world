// The click heard and felt while the 360° view is turned by hand.
// The sound is made on the spot (no audio file). Vibration works on Android, not on iPhone.
let audio: AudioContext | undefined;

// browsers refuse sound and vibration until the visitor has tapped, clicked or pressed a key
const allowed = () => navigator.userActivation?.hasBeenActive !== false;

/** Call from a touch, click or key press so that sound can start. */
export function wakeSound() {
  if (!allowed()) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
  } catch { /* this browser has no sound: stay silent */ }
}

export function click() {
  if (allowed()) navigator.vibrate?.(12);
  if (audio?.state !== 'running') return;
  const now = audio.currentTime, tone = audio.createOscillator(), level = audio.createGain();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(1800, now); tone.frequency.exponentialRampToValueAtTime(500, now + 0.03);
  level.gain.setValueAtTime(0.16, now); level.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
  tone.connect(level).connect(audio.destination); tone.start(now); tone.stop(now + 0.04);
}
