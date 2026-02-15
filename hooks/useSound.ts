
import { useCallback, useState, useEffect } from 'react';

export const useSound = () => {
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const savedMute = localStorage.getItem('mt-sound-muted');
    if (savedMute === 'true') setIsMuted(true);
  }, []);

  const toggleMute = () => {
    const newState = !isMuted;
    setIsMuted(newState);
    localStorage.setItem('mt-sound-muted', String(newState));
  };

  const playTone = useCallback((freq: number, type: OscillatorType, duration: number, delay = 0) => {
    if (isMuted) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + delay + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + duration);
    } catch (e) {
      console.error("Audio play failed", e);
    }
  }, [isMuted]);

  // "Pop" sound for Chat
  const playPop = useCallback(() => {
    playTone(600, 'sine', 0.1);
  }, [playTone]);

  // "Coin/Ping" sound for Success/Result
  const playSuccess = useCallback(() => {
    if (isMuted) return;
    // Play a high chord
    playTone(800, 'sine', 0.6, 0);
    playTone(1200, 'sine', 0.6, 0.1);
  }, [isMuted, playTone]);

  // "Whoosh" sound for Analysis Start (Simulated with noise if possible, or low freq sweep)
  const playWhoosh = useCallback(() => {
      if (isMuted) return;
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        // Low frequency sweep to simulate air
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(100, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.3);
        
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.15);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } catch (e) {}
  }, [isMuted]);

  return { isMuted, toggleMute, playPop, playSuccess, playWhoosh };
};
