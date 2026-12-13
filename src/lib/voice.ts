import { useCallback, useEffect, useRef, useState } from 'react';

type SpeechResult = {
  isFinal: boolean;
  0: { transcript: string };
};

type SpeechEvent = {
  resultIndex: number;
  results: ArrayLike<SpeechResult>;
};

type SpeechError = {
  error?: string;
};

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: SpeechError) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
};

type RecognitionCtor = new () => Recognition;

function getCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function useVoiceInput(lang: 'en' | 'ur', onFinal: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const [supported, setSupported] = useState(false);
  const recognitionRef = useRef<Recognition | null>(null);
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  useEffect(() => {
    setSupported(!!getCtor());
    return () => {
      recognitionRef.current?.abort?.();
    };
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
    setInterim('');
  }, []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) {
      setError('Voice input works in Chrome or Edge. Please type your search instead.');
      return;
    }
    if (listening) {
      stop();
      return;
    }

    const recognition = new Ctor();
    recognition.lang = lang === 'ur' ? 'ur-PK' : 'en-PK';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let finalText = '';
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript || '';
        if (result.isFinal) finalText += transcript;
        else interimText += transcript;
      }
      setInterim(interimText);
      if (finalText.trim()) {
        setInterim('');
        onFinalRef.current(finalText.trim());
      }
    };

    recognition.onerror = (event) => {
      const code = event.error || '';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        setError('Microphone permission was blocked. Allow it in your browser and try again.');
      } else if (code === 'no-speech') {
        setError('No speech was detected. Try again a little closer to the microphone.');
      } else if (code === 'language-not-supported') {
        setError('Urdu voice recognition is not available in this browser. Try Chrome, or type in English.');
      } else {
        setError('Voice input could not start. Check your microphone and try again.');
      }
      setListening(false);
      setInterim('');
    };

    recognition.onend = () => {
      setListening(false);
      setInterim('');
    };

    recognitionRef.current = recognition;
    setError('');
    setInterim('');
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
      setError('Voice input could not start. Check your microphone and try again.');
    }
  }, [lang, listening, stop]);

  return { listening, interim, error, supported, start, stop, clearError: () => setError('') };
}
