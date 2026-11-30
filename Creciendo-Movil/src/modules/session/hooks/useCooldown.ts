import { useState, useEffect, useCallback } from 'react';

export function useCooldown(initialSeconds: number = 0) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  const start = useCallback((seconds: number) => {
    setSecondsLeft(seconds);
  }, []);

  const reset = useCallback(() => {
    setSecondsLeft(0);
  }, []);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [secondsLeft]);

  return {
    secondsLeft,
    isRunning: secondsLeft > 0,
    start,
    reset,
  };
}
