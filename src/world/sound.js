/* Background music plus one soft note per stop.
   The track is 96 BPM in B flat major. It plays from the start once, then repeats between LOOP.from
   and LOOP.to, two moments that match on the beat. A new track needs new LOOP times, in seconds,
   and NOTES in its own key. */
const TRACK = "/audio/theme.mp3";
const LOOP = { from: 55, to: 135 };
const MUSIC_VOLUME = 0.55;
/* B flat major pentatonic, as steps above F. */
const LOWEST_NOTE = 174.61;
const NOTES = [0, 2, 5, 7, 9, 12, 14, 17, 19, 21, 24, 26, 29, 31, 33, 36];
const OPEN = 16000;
const MUFFLED = 520;

let audio = null;
let filter = null;
let recording = null;

/* Download and decode once, on the first press, so visitors who stay silent never pay for it. */
async function loadTrack() {
  const response = await fetch(TRACK);
  if (!response.ok) throw new Error(`Music: ${response.status}`);
  const data = await response.arrayBuffer();
  return new OfflineAudioContext(2, 1, 44100).decodeAudioData(data);
}

async function startMusic(context) {
  filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = OPEN;
  const gain = context.createGain();
  gain.gain.value = 0;
  filter.connect(gain).connect(context.destination);
  try {
    recording ??= loadTrack();
    const buffer = await recording;
    if (context !== audio) return; /* switched off again while loading */
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = LOOP.from;
    source.loopEnd = LOOP.to;
    source.connect(filter);
    source.start();
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(MUSIC_VOLUME, context.currentTime + 1.5);
  } catch (error) {
    recording = null; /* try again on the next press */
    console.warn(error.message);
  }
}

export const sound = {
  toggle() {
    if (audio) {
      audio.close();
      audio = null;
      filter = null;
    } else {
      audio = new AudioContext();
      startMusic(audio);
      this.note(0, true);
    }
    return Boolean(audio);
  },
  /* While the menu is open the music sounds as if it were in the next room. */
  muffle(on) {
    filter?.frequency.setTargetAtTime(on ? MUFFLED : OPEN, audio.currentTime, 0.18);
  },
  note(stop, chord = false) {
    if (!audio) return;
    (chord ? [0, 2, 4] : [0]).forEach((offset, i) => {
      const step = NOTES[Math.min(NOTES.length - 1, (stop % NOTES.length) + offset)];
      const start = audio.currentTime + i * 0.05;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = "triangle";
      osc.frequency.value = LOWEST_NOTE * 2 ** (step / 12);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, start + 1.5);
      osc.connect(gain).connect(audio.destination);
      osc.start(start);
      osc.stop(start + 1.6);
    });
  },
};
