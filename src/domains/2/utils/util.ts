/** 월별 페이지 주소. month는 0부터 시작 (0 = 1월) */
export function getMonthPath(year: number, month: number) {
  return `/2/${year}/${month + 1}`;
}

export function getDaysInMonth(y: number, m: number) {
  return new Date(y, m + 1, 0).getDate();
}

export function getRequiredHours(y: number, m: number) {
  return Math.floor(40 * (getDaysInMonth(y, m) / 7));
}

export function getLimitedHours(y: number, m: number) {
  return Math.floor((getDaysInMonth(y, m) / 7) * 12);
}

export function timeToMinutes(t?: string) {
  if (!t) return null;
  const [h, min] = t.split(":").map(Number);
  if (isNaN(h) || isNaN(min)) return null;
  return h * 60 + min;
}

export function minutesToHHMM(min: number): string {
  if (min < 0) return `-${minutesToHHMM(-min)}`;
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(
    min % 60
  ).padStart(2, "0")}`;
}

export function getDayLabel(y: number, m: number, d: number) {
  return ["일", "월", "화", "수", "목", "금", "토"][new Date(y, m, d).getDay()];
}

export function isWeekend(y: number, m: number, d: number) {
  const day = new Date(y, m, d).getDay();
  return day === 0 || day === 6;
}

export function shiftTime(t: string | undefined, diff: number): string | undefined {
  const min = timeToMinutes(t);
  if (min === null) return undefined;
  return minutesToHHMM((min + diff + 1440) % 1440);
}
