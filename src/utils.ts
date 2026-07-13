// Small helpers for auto-generating values the user shouldn't have to type.

export function generateBookingId(): string {
  const n = Math.floor(Math.random() * 900000) + 100000;
  return `BK${n}`;
}

export function generateDeviceFingerprint(): string {
  const seed = `${navigator.userAgent}|${screen.width}x${screen.height}|${new Date().getTimezoneOffset()}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return `fp_${Math.abs(hash).toString(16)}`;
}

export function nowLocalDateTime(): string {
  // Format for <input type="datetime-local"> -> YYYY-MM-DDTHH:mm
  const d = new Date();
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
