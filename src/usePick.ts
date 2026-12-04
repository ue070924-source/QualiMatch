import { useEffect, useRef, useState } from 'react';

/** 選んだマークが塗られるのを見せてから次へ進む */
export function usePick(commit: (index: number) => void) {
  const [picking, setPicking] = useState<number>();
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function pick(index: number) {
    if (picking !== undefined) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { commit(index); return; }
    setPicking(index);
    timer.current = window.setTimeout(() => { setPicking(undefined); commit(index); }, 220);
  }
  return { picking, pick };
}
