import type { WEEKEND_TYPES, WORK_TYPES } from "@/domains/2/constants/constant";

export type WorkTypeValue = (typeof WORK_TYPES)[number]["value"];
export type WeekendTypeValue = (typeof WEEKEND_TYPES)[number]["value"];

export interface BreakTime {
  id: number;
  start: string;
  end: string;
}

export interface DayRecord {
  start?: string;
  end?: string;
  type?: WorkTypeValue;
  weekendType?: WeekendTypeValue;
  breaks?: BreakTime[];
  /** 반차·반반차 부재 시작 시각 (종료 시각은 유형별 고정 시간으로 계산) */
  leaveStart?: string;
}

export type MonthRecords = Record<number, DayRecord>;

/** 하루 계산 결과 (분) */
export interface DayStat {
  /** 실근로 시간 */
  worked: number;
  /** 유형에 따라 더하는 시간 */
  bonus: number;
  total: number;
  /** 부재 시간과 출퇴근이 겹쳐 실근로에서 뺀 시간 */
  leaveOverlap: number;
}
