import dayjs, { Dayjs } from "dayjs";

// "HH:mm" 문자열과 시간 입력칸(TimeField) 값 변환

export function dayjsToStr(v: Dayjs | null): string | undefined {
  if (!v || !v.isValid()) return undefined;
  return v.format("HH:mm");
}

export function strToDayjs(t?: string): Dayjs | null {
  if (!t) return null;
  const parsed = dayjs(`2000-01-01 ${t}`);
  return parsed.isValid() ? parsed : null;
}
