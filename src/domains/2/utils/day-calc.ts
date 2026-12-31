import { LUNCH_BREAK, WORK_TYPES } from "@/domains/2/constants/constant";
import { WorkPolicy } from "@/domains/2/constants/policy";
import {
  BreakTime,
  DayRecord,
  DayStat,
  WorkTypeValue,
} from "@/domains/2/types/type";
import { timeToMinutes } from "@/domains/2/utils/util";

/** 점심을 수정·삭제할 수 없는 날인지 여부. 주말근무·휴일근무는 고정하지 않음 */
export function isLunchFixed(
  policy: WorkPolicy,
  rec: Partial<DayRecord>,
  isWeekendDay: boolean
): boolean {
  return policy.fixedLunch && !isWeekendDay && rec.type !== "holidayWork";
}

/** 점심이 고정이면 저장된 점심 값과 관계없이 12:00~13:00을 맨 앞에 둠 */
export function applyFixedLunch(
  lunchFixed: boolean,
  breaks: BreakTime[]
): BreakTime[] {
  if (!lunchFixed) return breaks;
  return [LUNCH_BREAK, ...breaks.filter((b) => b.id !== LUNCH_BREAK.id)];
}

// 휴게시간을 [시작, 종료] 분으로 변환. 자정을 넘긴 근무·휴게와도 비교할 수 있게
// 전날·당일·다음 날 구간을 모두 만들고, 실제 겹침은 사용하는 쪽에서 계산
function toBreakRanges(
  policy: WorkPolicy,
  breaks: BreakTime[]
): [number, number][] {
  const ranges = breaks.flatMap((b): [number, number][] => {
    const bs = timeToMinutes(b.start);
    const beRaw = timeToMinutes(b.end);
    if (bs === null || beRaw === null) return [];
    const be = beRaw < bs ? beRaw + 1440 : beRaw;
    return [-1440, 0, 1440].map((offset) => [bs + offset, be + offset]);
  });
  if (!policy.mergeBreaks) return ranges;

  // 휴게시간끼리 겹쳐도 두 번 차감되지 않도록 합침
  const merged: [number, number][] = [];
  ranges
    .sort((a, b) => a[0] - b[0])
    .forEach(([bs, be]) => {
      const last = merged[merged.length - 1];
      if (last && bs <= last[1]) last[1] = Math.max(last[1], be);
      else merged.push([bs, be]);
    });
  return merged;
}

export function calcBreakMinutes(
  policy: WorkPolicy,
  start: string,
  end: string,
  breaks: BreakTime[]
): number {
  const s = timeToMinutes(start);
  let e = timeToMinutes(end);
  if (s === null || e === null) return 0;
  if (e < s) e += 1440;
  if (e <= s) return 0;
  const workEnd = e;
  return toBreakRanges(policy, breaks).reduce(
    (sum, [bs, be]) =>
      sum + Math.max(0, Math.min(workEnd, be) - Math.max(s, bs)),
    0
  );
}

/** 부재 시간을 입력하는 날이면 유형별 고정 시간(분), 아니면 null */
export function getLeaveMinutes(
  policy: WorkPolicy,
  type?: WorkTypeValue
): number | null {
  if (!policy.leaveTimeRequired) return null;
  if (type !== "half" && type !== "quarter") return null;
  return WORK_TYPES.find((t) => t.value === type)!.bonus;
}

/** 부재 시간을 입력해야 하는데 아직 입력하지 않은 상태 (입력 전에는 휴가 시간을 반영하지 않음) */
export function isLeavePending(policy: WorkPolicy, rec: Partial<DayRecord>): boolean {
  return (
    getLeaveMinutes(policy, rec.type) !== null &&
    timeToMinutes(rec.leaveStart) === null
  );
}

/** 출퇴근 시간 중 부재 시간과 겹치는 시간 (이미 차감된 휴게시간은 제외) */
export function calcLeaveOverlapMinutes(
  policy: WorkPolicy,
  rec: Partial<DayRecord>,
  breaks: BreakTime[]
): number {
  const leaveMinutes = getLeaveMinutes(policy, rec.type);
  const leaveStart = timeToMinutes(rec.leaveStart);
  const s = timeToMinutes(rec.start);
  const eRaw = timeToMinutes(rec.end);
  if (leaveMinutes === null || leaveStart === null) return 0;
  if (s === null || eRaw === null) return 0;
  const e = eRaw < s ? eRaw + 1440 : eRaw;
  const breakRanges = toBreakRanges(policy, breaks);

  // 자정을 넘겨 근무한 경우 다음 날 시각과도 비교
  return [0, 1440].reduce((sum, offset) => {
    const from = Math.max(s, leaveStart + offset);
    const to = Math.min(e, leaveStart + leaveMinutes + offset);
    if (to <= from) return sum;
    const breakMins = breakRanges.reduce(
      (acc, [bs, be]) => acc + Math.max(0, Math.min(to, be) - Math.max(from, bs)),
      0
    );
    return sum + Math.max(0, to - from - breakMins);
  }, 0);
}

/** 하루의 실근로·휴가 시간 계산 */
export function calcDayStat(
  policy: WorkPolicy,
  rec: Partial<DayRecord>,
  isWeekendDay: boolean
): DayStat {
  if (isWeekendDay && (rec.weekendType ?? "weekend") === "weekend")
    return { worked: 0, bonus: 0, total: 0, leaveOverlap: 0 };

  const typeInfo = WORK_TYPES.find(
    (t) => t.value === (rec.type ?? "work")
  )!;
  const start = timeToMinutes(rec.start);
  const end = timeToMinutes(rec.end);
  const rawWorked =
    start !== null && end !== null
      ? (end < start ? end + 1440 : end) - start
      : 0;
  const breaks = applyFixedLunch(
    isLunchFixed(policy, rec, isWeekendDay),
    rec.breaks ?? []
  );
  const breakMins =
    rawWorked > 0 && rec.start && rec.end
      ? calcBreakMinutes(policy, rec.start, rec.end, breaks)
      : 0;
  const leaveOverlap = calcLeaveOverlapMinutes(policy, rec, breaks);
  const worked = Math.max(0, rawWorked - breakMins - leaveOverlap);
  const bonus = isLeavePending(policy, rec) ? 0 : typeInfo.bonus;
  return { worked, bonus, total: worked + bonus, leaveOverlap };
}
