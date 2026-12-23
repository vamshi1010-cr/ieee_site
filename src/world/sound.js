/* One soft note per stop, on a pentatonic scale so any order sounds in tune. */
const STEPS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
let audio = null;

export const sound = {
  toggle() {
    if (audio) {
      audio.close();
      audio = null;
    } else {
      audio = new AudioContext();
      this.note(0, true);
    }
    return Boolean(audio);
  },
  note(stop, chord = false) {
    if (!audio) return;
    (chord ? [0, 2, 4] : [0]).forEach((offset, i) => {
      const step = STEPS[Math.min(STEPS.length - 1, (stop % STEPS.length) + offset)];
      const start = audio.currentTime + i * 0.05;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = "triangle";
      osc.frequency.value = 164.8 * 2 ** (step / 12);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.1, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, start + 1.5);
      osc.connect(gain).connect(audio.destination);
      osc.start(start);
      osc.stop(start + 1.6);
    });
  },
};
