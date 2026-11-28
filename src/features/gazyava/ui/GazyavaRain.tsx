'use client';

import { cx } from '@shared/lib';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import styles from './GazyavaRain.module.css';

const BOTTLES = ['/gazyva/coke.png', '/gazyva/fanta.png', '/gazyva/sprite.png'] as const;
const SHOW_MS = 30_000;
const SPAWN_MS = 65;

export type GazyavaRainHandle = { start: () => void };

type Motion = 'spin' | 'wobble' | 'still';

type Drop = {
  id: number;
  src: (typeof BOTTLES)[number];
  motion: Motion;
  style: CSSProperties;
};

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function makeDrop(id: number): Drop {
  const depth = Math.random();
  const near = depth > 0.7;
  const far = depth < 0.3;
  const size = far ? rand(16, 22) : near ? rand(34, 46) : rand(22, 32);
  const fall = far ? rand(7.4, 10) : near ? rand(3.5, 5.1) : rand(5.1, 7.2);
  const roll = Math.random();
  const motion: Motion = roll > 0.6 ? 'spin' : roll > 0.28 ? 'wobble' : 'still';
  const tilt = rand(-22, 22);

  return {
    id,
    src: BOTTLES[Math.floor(Math.random() * BOTTLES.length)],
    motion,
    style: {
      '--left': `${rand(1, 93).toFixed(2)}%`,
      '--size': `${Math.round(size)}px`,
      '--fall': `${fall.toFixed(2)}s`,
      '--drift': `${rand(-80, 80).toFixed(0)}px`,
      '--tilt': `${tilt.toFixed(0)}deg`,
      '--spin': `${rand(1.05, 3.6).toFixed(2)}s`,
      '--z': Math.round(1 + depth * 12),
      '--opacity': Number((far ? rand(0.42, 0.68) : near ? 1 : rand(0.78, 0.96)).toFixed(2)),
    } as CSSProperties,
  };
}

export const GazyavaRain = forwardRef<GazyavaRainHandle>(function GazyavaRain(_, ref) {
  const [drops, setDrops] = useState<Drop[]>([]);
  const [mounted, setMounted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const nextId = useRef(1);
  const spawnTimer = useRef<number>(0);
  const stopTimer = useRef<number>(0);

  function clearTimers() {
    window.clearInterval(spawnTimer.current);
    window.clearTimeout(stopTimer.current);
    spawnTimer.current = 0;
    stopTimer.current = 0;
  }

  function stop() {
    clearTimers();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setDrops([]);
  }

  function start() {
    stop();
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      void audio.play().catch(() => undefined);
    }
    spawnTimer.current = window.setInterval(() => {
      setDrops((current) => current.concat(makeDrop(nextId.current++)));
    }, SPAWN_MS);
    stopTimer.current = window.setTimeout(stop, SHOW_MS);
  }

  const startRef = useRef(start);
  startRef.current = start;
  useImperativeHandle(ref, () => ({ start: () => startRef.current() }), []);

  useEffect(() => {
    setMounted(true);
    return () => {
      clearTimers();
      audioRef.current?.pause();
    };
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div className={styles.stage} aria-hidden="true">
      <audio ref={audioRef} src="/gazyva/gazyava.mp3" preload="auto" />
      {drops.map((drop) => (
        <span
          key={drop.id}
          className={cx(styles.drop, styles[drop.motion])}
          style={drop.style}
          onAnimationEnd={(event) => {
            if (event.target !== event.currentTarget) return;
            setDrops((current) => current.filter((item) => item.id !== drop.id));
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- локальные png из public, next/image не нужен */}
          <img src={drop.src} alt="" />
        </span>
      ))}
    </div>,
    document.body,
  );
});
