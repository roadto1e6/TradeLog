import { useState, useEffect, useRef } from 'react';

export function useFlashOnChange(value: number): 'up' | 'down' | null {
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const prevValue = useRef(value);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      prevValue.current = value;
      return;
    }

    if (prevValue.current !== value) {
      if (value > prevValue.current) {
        setFlash('up');
      } else if (value < prevValue.current) {
        setFlash('down');
      }
      prevValue.current = value;

      const timer = setTimeout(() => setFlash(null), 600);
      return () => clearTimeout(timer);
    }
  }, [value]);

  return flash;
}

export function getFlashClass(flash: 'up' | 'down' | null): string {
  if (flash === 'up') return 'animate-flash-up';
  if (flash === 'down') return 'animate-flash-down';
  return '';
}
