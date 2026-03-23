"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hook to analyze audio frequencies in real-time.
 * Mantiene la promesa de no bloquear el main thread (Antigravity Poka-Yoke).
 */
export function useAudioAnalyzer(audioRef: React.RefObject<HTMLAudioElement | null>) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!audioRef.current) return;

    const audioElement = audioRef.current;

    const initAudio = () => {
      try {
        if (!audioContextRef.current) {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          audioContextRef.current = new AudioContextClass();
          
          analyzerRef.current = audioContextRef.current.createAnalyser();
          analyzerRef.current.fftSize = 64; // Low poly, just enough for visual reaction without stutter
          
          const bufferLength = analyzerRef.current.frequencyBinCount;
          dataArrayRef.current = new Uint8Array(bufferLength);
          
          // Verificar que el elemento no esté conectado previamente
          if (!(audioElement as any)._isConnectedToAudioContext) {
            sourceRef.current = audioContextRef.current.createMediaElementSource(audioElement);
            sourceRef.current.connect(analyzerRef.current);
            analyzerRef.current.connect(audioContextRef.current.destination);
            (audioElement as any)._isConnectedToAudioContext = true;
          }

          setIsReady(true);
        }
        
        // Resume context in case it was suspended by browser autoplay policies
        if (audioContextRef.current.state === "suspended") {
          audioContextRef.current.resume();
        }
      } catch (err) {
        console.warn("[Vanguard WebGL] Contexto de Audio suspendido o denegado:", err);
      }
    };

    // Initialize only when playing to ensure interaction requirements are met
    audioElement.addEventListener("play", initAudio);

    return () => {
      audioElement.removeEventListener("play", initAudio);
    };
  }, [audioRef]);

  /**
   * Obtiene la intensidad del bajo (frecuencias bajas) normalizada entre 0 y 1.
   * Totalmente asíncrono, ideal para el useFrame de r3f.
   */
  const getAverageFrequency = (): number => {
    if (!analyzerRef.current || !dataArrayRef.current) return 0;
    
    analyzerRef.current.getByteFrequencyData(dataArrayRef.current);
    
    // Average the low frequencies for punchy reactivity
    let sum = 0;
    const itemsToAverage = 5; 
    for (let i = 0; i < itemsToAverage; i++) {
        sum += dataArrayRef.current[i];
    }
    
    return (sum / itemsToAverage) / 255;
  };

  return { isReady, getAverageFrequency };
}
