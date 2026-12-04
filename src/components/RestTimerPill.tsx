import React, { useEffect, useRef, useState } from 'react';
import { Timer, X } from 'lucide-react';

const PRESETS = [60, 90, 120] as const;

function playDoneChime(ctx: AudioContext | null) {
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    [0, 0.22].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.18, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.17);
    });
  } catch {
    // Audio playback optional
  }
}

export const RestTimerPill: React.FC = () => {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [presetIdx, setPresetIdx] = useState(1); // default 90s
  const audioCtxRef = useRef<AudioContext | null>(null);

  const unlockAudio = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx && !audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (secondsLeft === null) return;
    if (secondsLeft <= 0) {
      // Android haptic + iOS Web Audio double-beep chime
      if ('vibrate' in navigator) {
        navigator.vibrate([180, 90, 180]);
      }
      playDoneChime(audioCtxRef.current);
      const t = window.setTimeout(() => setSecondsLeft(null), 2200);
      return () => window.clearTimeout(t);
    }
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s !== null && s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [secondsLeft]);

  const handleTap = () => {
    unlockAudio();
    if (secondsLeft === null) {
      setSecondsLeft(PRESETS[presetIdx]);
    } else {
      const next = (presetIdx + 1) % PRESETS.length;
      setPresetIdx(next);
      setSecondsLeft(PRESETS[next]);
    }
  };

  if (secondsLeft !== null) {
    const done = secondsLeft === 0;
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    const label = done ? '開組！' : `${mins}:${String(secs).padStart(2, '0')}`;

    return (
      <div
        className={`h-9 rounded-full pl-3 pr-1.5 flex items-center gap-1.5 border text-xs font-bold tabular-nums transition ${
          done
            ? 'bg-[#C8FF2E] text-[#0A0B0E] border-[#C8FF2E] animate-pulse'
            : 'bg-[#FF6B4A]/18 text-[#FF8A70] border-[#FF6B4A]/40'
        }`}
      >
        <button type="button" onClick={handleTap} className="flex items-center gap-1.5">
          <Timer className="w-3.5 h-3.5" />
          <span>{label}</span>
        </button>
        <button
          type="button"
          aria-label="停止計時"
          onClick={() => setSecondsLeft(null)}
          className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/20"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleTap}
      title="組間休息計時器 (點擊切換 60/90/120 秒)"
      className="h-9 px-3 rounded-full bg-[#161922] border border-white/[0.08] text-zinc-300 text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition"
    >
      <Timer className="w-3.5 h-3.5 text-[#C8FF2E]" />
      <span className="tabular-nums">{PRESETS[presetIdx]}s</span>
    </button>
  );
};
