export function installFixedClock(isoTimestamp: string): () => void {
  const fixedTime = new Date(isoTimestamp).getTime();
  const originalDateNow = Date.now;

  Date.now = () => fixedTime;

  return () => {
    Date.now = originalDateNow;
  };
}
