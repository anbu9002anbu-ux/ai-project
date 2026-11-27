let currentAudio: HTMLAudioElement | null = null;
let speechRequestCounter = 0;

export function stopAllSpeech(): void {
  speechRequestCounter += 1;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function speakWithBrowserSynthesis(text: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const tamilVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('ta')) ||
        voices.find((v) => v.lang.toLowerCase().includes('in'));
      if (tamilVoice) {
        utterance.voice = tamilVoice;
      }
      utterance.lang = 'ta-IN';
      utterance.rate = 0.88;
      utterance.pitch = 1.0;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    } catch {
      resolve();
    }
  });
}

export async function speakTamil(
  text: string,
  options: {
    enabled?: boolean;
    useAiTts?: boolean;
    onCaption?: (text: string) => void;
    onStart?: () => void;
    onEnd?: () => void;
  } = {}
): Promise<void> {
  const { enabled = true, useAiTts = false, onCaption, onStart, onEnd } = options;

  if (onCaption) {
    onCaption(text);
  }
  if (!enabled || !text.trim()) {
    return;
  }

  stopAllSpeech();
  const requestId = speechRequestCounter;
  onStart?.();

  if (useAiTts) {
    try {
      const response = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (requestId !== speechRequestCounter) {
        onEnd?.();
        return;
      }

      if (response.ok) {
        const data = (await response.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          await new Promise<void>((resolve) => {
            const audio = new Audio(
              `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`
            );
            currentAudio = audio;
            audio.onended = () => {
              if (currentAudio === audio) currentAudio = null;
              resolve();
            };
            audio.onerror = () => {
              if (currentAudio === audio) currentAudio = null;
              resolve();
            };
            audio.play().catch(() => {
              if (currentAudio === audio) currentAudio = null;
              speakWithBrowserSynthesis(text).then(resolve);
            });
          });
          onEnd?.();
          return;
        }
      }
    } catch {
      // Fallback smoothly to browser speech synthesis for uninterrupted elder accessibility
    }
  }

  if (requestId === speechRequestCounter) {
    await speakWithBrowserSynthesis(text);
  }
  onEnd?.();
}

export interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function getBrowserSpeechRecognition(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        const base64 = result.split(',')[1] || '';
        resolve(base64);
      } else {
        reject(new Error('Failed to read audio blob.'));
      }
    };
    reader.onerror = () => reject(new Error('Audio conversion failed.'));
    reader.readAsDataURL(blob);
  });
}
