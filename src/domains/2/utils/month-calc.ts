import { getDefaultRecord } from "@/domains/2/constants/constant";
import { WorkPolicy } from "@/domains/2/constants/policy";
import { DayStat, MonthRecords } from "@/domains/2/types/type";
import { calcDayStat, isLeavePending } from "@/domains/2/utils/day-calc";
import {
  getDaysInMonth,
  getLimitedHours,
  getRequiredHours,
  isWeekend,
} from "@/domains/2/utils/util";

export type MonthSummary = ReturnType<typeof calcMonthSummary>;

/** 한 달 기록을 합산해 화면에 필요한 값을 모두 계산. month는 0부터 시작 (0 = 1월) */
export function calcMonthSummary(
  policy: WorkPolicy,
  year: number,
  month: number,
  records: MonthRecords
) {
  const days = getDaysInMonth(year, month);
  const requiredMinutes = getRequiredHours(year, month) * 60;
  const limitedMinutes = getLimitedHours(year, month) * 60;

  const dayStats: Record<number, DayStat> = {};
  /** 유형별 사용 일 수 (부재 시간을 입력하지 않은 휴가는 제외) */
  const bonusTypeCounts: Record<string, number> = {
    annual: 0,
    half: 0,
    quarter: 0,
    holiday: 0,
    holidayWork: 0,
  };
  const holidayDates: number[] = [];
  let weekdayCount = 0;
  let workedDayCount = 0;
  let totalMinutes = 0;
  let actualWorkedMinutes = 0;
  let leaveOverlapMinutes = 0;
  let bonusMinutes = 0;

  for (let d = 1; d <= days; d++) {
    const rec = records[d] ?? getDefaultRecord();
    const type = rec.type ?? "work";
    const weekend = isWeekend(year, month, d);
    const isWeekendOff =
      weekend && (rec.weekendType ?? "weekend") === "weekend";

    const stat = calcDayStat(policy, rec, weekend);
    dayStats[d] = stat;
    totalMinutes += stat.total;
    actualWorkedMinutes += stat.worked;
    leaveOverlapMinutes += stat.leaveOverlap;
    bonusMinutes += stat.bonus;

    if (!isWeekendOff && !isLeavePending(policy, rec) && type in bonusTypeCounts)
      bonusTypeCounts[type]++;

    if (weekend) continue;
    weekdayCount++;
    if (type === "holiday" || type === "holidayWork") holidayDates.push(d);
    else if (stat.total > 0) workedDayCount++;
  }

  const holidayCount = holidayDates.length;
  const weekdayStandardMinutes = weekdayCount * 8 * 60;
  const weekdayVsRequiredDiffMinutes = weekdayStandardMinutes - requiredMinutes;

  const workdayCount = Math.max(1, weekdayCount - holidayCount);
  const workdayRequiredMinutes = Math.max(
    0,
    requiredMinutes - holidayCount * 480
  );
  const adjustedBonusMinutes = bonusMinutes - holidayCount * 480;
  const adjustedTotalMinutes = totalMinutes - holidayCount * 480;

  const remainMinutes = workdayRequiredMinutes - adjustedTotalMinutes;
  const isDone = adjustedTotalMinutes >= workdayRequiredMinutes;
  const progressPct = Math.min(
    workdayRequiredMinutes > 0
      ? (adjustedTotalMinutes / workdayRequiredMinutes) * 100
      : 100,
    100
  );
  const overtimeMinutes = Math.max(0, actualWorkedMinutes - requiredMinutes);
  const avgDailyRequiredMinutes = Math.ceil(
    workdayRequiredMinutes / workdayCount
  );

  // 나눗셈을 먼저 하면 소수점 오차가 올림되어 1분 커질 수 있으므로 곱셈을 먼저 함
  const workedDayExpectedMinutes = Math.ceil(
    (workdayRequiredMinutes * workedDayCount) / workdayCount
  );
  const workdDayVsRequiredDiffMinutes =
    adjustedTotalMinutes - workedDayExpectedMinutes;
  const remainingDayCount = workdayCount - workedDayCount;
  const neededMinutes = Math.max(0, remainMinutes);
  // 남은 근무일이 없는데 시간이 부족하면 나눌 수 없으므로 null
  const neededDailyMinutes =
    neededMinutes === 0
      ? 0
      : remainingDayCount > 0
      ? Math.ceil(neededMinutes / remainingDayCount)
      : null;

  return {
    days,
    dayStats,
    bonusTypeCounts,
    holidayDates,
    holidayCount,
    weekdayCount,
    workdayCount,
    workedDayCount,
    remainingDayCount,
    requiredMinutes,
    limitedMinutes,
    workdayRequiredMinutes,
    weekdayStandardMinutes,
    weekdayVsRequiredDiffMinutes,
    actualWorkedMinutes,
    leaveOverlapMinutes,
    adjustedBonusMinutes,
    adjustedTotalMinutes,
    remainMinutes,
    overtimeMinutes,
    isDone,
    progressPct,
    avgDailyRequiredMinutes,
    workedDayExpectedMinutes,
    workdDayVsRequiredDiffMinutes,
    neededMinutes,
    neededDailyMinutes,
  };
}
