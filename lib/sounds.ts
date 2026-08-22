let correctAudio: HTMLAudioElement | null = null;
let finishAudio: HTMLAudioElement | null = null;

function getCorrectAudio(): HTMLAudioElement {
  if (!correctAudio) {
    correctAudio = new Audio("/sounds/correct.mp3");
  }
  return correctAudio;
}

function getFinishAudio(): HTMLAudioElement {
  if (!finishAudio) {
    finishAudio = new Audio("/sounds/finish.mp3");
  }
  return finishAudio;
}

function play(audio: HTMLAudioElement): void {
  audio.currentTime = 0;
  void audio.play().catch(() => {});
}

export function playCorrectSound(): void {
  if (typeof window === "undefined") return;
  play(getCorrectAudio());
}

export function playFinishSound(): void {
  if (typeof window === "undefined") return;
  play(getFinishAudio());
}
