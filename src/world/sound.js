/* Background music plus one soft note per stop.
   Music: put a track at public/audio/theme.mp3. Without it the notes still play.
   The notes use E major pentatonic, so the track should be in E major too. */
const TRACK = "/audio/theme.mp3";
const MUSIC_VOLUME = 0.5;
const CROSSFADE = 4;
const STEPS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];

let audio = null;
let filter = null;
let decks = [];

/* Two players take turns, overlapping by a few seconds, so the loop has no gap. */
function makeDeck() {
  const player = new Audio(TRACK);
  player.preload = "auto";
  const gain = audio.createGain();
  gain.gain.value = 0;
  audio.createMediaElementSource(player).connect(gain).connect(filter);
  return { player, gain };
}

function fade({ gain }, to, seconds) {
  const now = audio.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(gain.gain.value, now);
  gain.gain.linearRampToValueAtTime(to, now + seconds);
}

function startMusic() {
  filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 16000;
  filter.connect(audio.destination);
  decks = [makeDeck(), makeDeck()];
  decks.forEach((deck, i) => {
    const next = decks[1 - i];
    let handedOver = false;
    deck.player.addEventListener("play", () => (handedOver = false));
    deck.player.addEventListener("timeupdate", () => {
      const { duration, currentTime, paused } = deck.player;
      if (handedOver || paused || !audio || !(duration - currentTime < CROSSFADE)) return;
      handedOver = true;
      next.player.currentTime = 0;
      next.player.play().catch(() => {});
      fade(deck, 0, CROSSFADE);
      fade(next, MUSIC_VOLUME, CROSSFADE);
    });
  });
  /* Phones only allow players that were started by a tap, so wake both now. */
  decks[1].player
    .play()
    .then(() => decks[1]?.player.pause())
    .catch(() => {});
  decks[0].player
    .play()
    .then(() => audio && fade(decks[0], MUSIC_VOLUME, 2.5))
    .catch(() => {});
}

export const sound = {
  toggle() {
    if (audio) {
      decks.forEach(({ player }) => player.pause());
      decks = [];
      audio.close();
      audio = null;
      filter = null;
    } else {
      audio = new AudioContext();
      startMusic();
      this.note(0, true);
    }
    return Boolean(audio);
  },
  /* While the menu is open the music sounds as if it were in the next room. */
  muffle(on) {
    filter?.frequency.setTargetAtTime(on ? 520 : 16000, audio.currentTime, 0.18);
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
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, start + 1.5);
      osc.connect(gain).connect(audio.destination);
      osc.start(start);
      osc.stop(start + 1.6);
    });
  },
};
