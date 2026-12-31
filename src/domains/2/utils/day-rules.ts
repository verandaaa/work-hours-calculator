import { LUNCH_BREAK } from "@/domains/2/constants/constant";
import { DAY_MESSAGES } from "@/domains/2/constants/messages";
import { WorkPolicy } from "@/domains/2/constants/policy";
import { BreakTime, DayRecord } from "@/domains/2/types/type";
import {
  calcBreakMinutes,
  calcLeaveOverlapMinutes,
  getLeaveMinutes,
  isLeavePending,
} from "@/domains/2/utils/day-calc";
import { timeToMinutes } from "@/domains/2/utils/util";

const MIN_DAILY_WORK_MINUTES = 4 * 60;

/** 근무 시간에 비해 부족한 휴게시간(분). 충분하면 0 */
export function getMissingBreakMinutes(
  policy: WorkPolicy,
  start: string | undefined,
  end: string | undefined,
  breaks: BreakTime[],
  leaveOverlapMinutes: number
): number {
  const s = timeToMinutes(start);
  let e = timeToMinutes(end);
  if (s === null || e === null) return 0;
  if (e < s) e += 1440;
  if (e <= s) return 0;

  const breakMins = calcBreakMinutes(policy, start!, end!, breaks);
  const workedMins = e - s - breakMins - leaveOverlapMinutes;

  const requiredBreak = Math.min(
    Math.floor(workedMins / 240) * 30,
    policy.maxRequiredBreak
  );
  return Math.max(0, requiredBreak - breakMins);
}

/** 노란 점으로 알려줄 이유 목록 (반차·반반차 부재 시간) */
export function getLeaveNotices(
  policy: WorkPolicy,
  rec: Partial<DayRecord>
): string[] {
  if (isLeavePending(policy, rec)) return [DAY_MESSAGES.leavePending()];
  // 휴게시간과만 겹쳐도 알려주도록 휴게시간을 빼지 않고 확인
  if (calcLeaveOverlapMinutes(policy, rec, []) > 0)
    return [DAY_MESSAGES.leaveOverlap()];
  return [];
}

/** from~to 중 ranges로 채워지지 않은 시간(분) */
function getUncoveredMinutes(
  from: number,
  to: number,
  ranges: [number, number][]
): number {
  let cursor = from;
  let uncovered = 0;
  [...ranges]
    .sort((a, b) => a[0] - b[0])
    .forEach(([start, end]) => {
      if (cursor >= to) return;
      if (start > cursor) uncovered += Math.min(start, to) - cursor;
      cursor = Math.max(cursor, end);
    });
  return uncovered + Math.max(0, to - cursor);
}

/**
 * 반차·반반차를 쓴 날, 부재 시간과 출퇴근을 합쳐도 비는 의무근로시간(분).
 * 부재 시간이나 출퇴근을 아직 입력하지 않았으면 판단할 수 없으므로 0
 */
function getMissingMandatoryMinutes(
  policy: WorkPolicy,
  rec: Partial<DayRecord>
): number {
  const hours = policy.mandatoryHours;
  const leaveMinutes = getLeaveMinutes(policy, rec.type);
  const leaveStart = timeToMinutes(rec.leaveStart);
  const start = timeToMinutes(rec.start);
  const end = timeToMinutes(rec.end);
  if (!hours || leaveMinutes === null || leaveStart === null) return 0;
  if (start === null || end === null) return 0;

  const ranges: [number, number][] = [
    [start, end < start ? end + 1440 : end],
    [leaveStart, leaveStart + leaveMinutes],
  ];
  // 고정 점심에는 근무하지 않아도 비는 시간으로 보지 않음
  if (policy.fixedLunch)
    ranges.push([
      timeToMinutes(LUNCH_BREAK.start)!,
      timeToMinutes(LUNCH_BREAK.end)!,
    ]);
  return getUncoveredMinutes(
    timeToMinutes(hours.startTo)!,
    timeToMinutes(hours.endFrom)!,
    ranges
  );
}

/** 규칙에 걸린 이유 목록. 시간 계산에는 영향을 주지 않음 */
export function getDayWarnings(
  policy: WorkPolicy,
  rec: Partial<DayRecord>,
  worked: number,
  missingBreakMinutes: number,
  isWeekday: boolean
): string[] {
  if (!policy.showWarnings) return [];
  const warnings: string[] = [];
  const start = timeToMinutes(rec.start);
  const end = timeToMinutes(rec.end);
  const hours = policy.mandatoryHours;
  // 주말·휴일근무에는 출퇴근 시각과 최소 시간을 확인하지 않음
  const type = rec.type ?? "work";
  const isWorkday = isWeekday && ["work", "half", "quarter"].includes(type);

  if (isWorkday && hours && start !== null) {
    // 반차·반반차를 쓴 날의 늦은 출근과 이른 퇴근은 의무근로시간으로 확인
    const isFullDay = type === "work";
    if (
      start < timeToMinutes(hours.startFrom)! ||
      (isFullDay && start > timeToMinutes(hours.startTo)!)
    )
      warnings.push(DAY_MESSAGES.startOutOfRange());
    // 퇴근이 출근보다 이른 시각이면 다음 날 퇴근이므로 확인하지 않음
    if (
      isFullDay &&
      end !== null &&
      end >= start &&
      end < timeToMinutes(hours.endFrom)!
    )
      warnings.push(DAY_MESSAGES.endOutOfRange());
    if (getMissingMandatoryMinutes(policy, rec) > 0)
      warnings.push(DAY_MESSAGES.mandatoryMissing());
  }
  // 반차·반반차를 쓴 날도 휴가를 뺀 실근로가 최소 시간 이상이어야 함
  if (
    isWorkday &&
    start !== null &&
    end !== null &&
    worked < MIN_DAILY_WORK_MINUTES
  ) {
    warnings.push(DAY_MESSAGES.shortWork());
  }
  if (missingBreakMinutes > 0) warnings.push(DAY_MESSAGES.breakMissing());
  return warnings;
}
