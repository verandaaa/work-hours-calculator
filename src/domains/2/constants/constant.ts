import type { BreakTime, DayRecord } from "@/domains/2/types/type";

export const WORK_TYPES = [
  { value: "work", label: "근무", bonus: 0 },
  { value: "annual", label: "연차", bonus: 480 },
  { value: "half", label: "반차", bonus: 240 },
  { value: "quarter", label: "반반차", bonus: 120 },
  { value: "holiday", label: "휴일", bonus: 480 },
  { value: "holidayWork", label: "휴일근무", bonus: 480 },
] as const;

export const WEEKEND_TYPES = [
  { value: "weekend", label: "주말" },
  { value: "work", label: "주말근무" },
] as const;

export const LUNCH_BREAK: BreakTime = { id: 1, start: "12:00", end: "13:00" };
export const DEFAULT_BREAKS: BreakTime[] = [LUNCH_BREAK];

export function getDefaultRecord(): Partial<DayRecord> {
  return { type: "work", breaks: DEFAULT_BREAKS.map((b) => ({ ...b })) };
}
