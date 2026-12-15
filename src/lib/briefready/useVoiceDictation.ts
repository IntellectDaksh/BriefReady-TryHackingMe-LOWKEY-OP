"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function useVoiceDictation(onTranscript: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [supported, setSupported] = useState(false);

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const baseTextRef = useRef("");
  const finalRef = useRef("");
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    setSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
    return () => {
      recRef.current?.stop();
    };
  }, []);

  const stop = useCallback(() => {
    recRef.current?.stop();
    recRef.current = null;
    setIsListening(false);
  }, []);

  const start = useCallback(
    (initialText: string) => {
      setVoiceError(null);
      const win = window as unknown as {
        SpeechRecognition?: SpeechRecognitionCtor;
        webkitSpeechRecognition?: SpeechRecognitionCtor;
      };
      const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (!Ctor) {
        setVoiceError("Live voice mic requires Chrome, Edge, or Safari.");
        return;
      }

      if (recRef.current) {
        stop();
        return;
      }

      baseTextRef.current = initialText.trim();
      finalRef.current = "";

      const rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = typeof navigator !== "undefined" && navigator.language ? navigator.language : "en-US";

      rec.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const chunk = res[0]?.transcript ?? "";
          if (res.isFinal) {
            finalRef.current += (finalRef.current ? " " : "") + chunk.trim();
          } else {
            interim += chunk;
          }
        }
        const spoken = [finalRef.current, interim.trim()].filter(Boolean).join(" ").trim();
        const combined = [baseTextRef.current, spoken].filter(Boolean).join(" ");
        onTranscriptRef.current(combined);
      };

      rec.onerror = (ev) => {
        if (ev.error === "not-allowed") {
          setVoiceError("Microphone permission denied. Allow mic access in browser settings.");
        } else if (ev.error !== "aborted" && ev.error !== "no-speech") {
          setVoiceError(`Voice error: ${ev.error}`);
        }
        setIsListening(false);
        recRef.current = null;
      };

      rec.onend = () => {
        setIsListening(false);
        recRef.current = null;
      };

      try {
        recRef.current = rec;
        rec.start();
        setIsListening(true);
      } catch {
        setVoiceError("Could not start microphone.");
        setIsListening(false);
        recRef.current = null;
      }
    },
    [stop]
  );

  return { isListening, supported, voiceError, start, stop };
}
