import { Equal, Info } from "lucide-react";
import { MonthSummary } from "@/domains/2/utils/month-calc";
import { getDayLabel, minutesToHHMM } from "@/domains/2/utils/util";

/** 표 아래 통계 카드. month는 0부터 시작 (0 = 1월) */
export default function MonthStats({
  year,
  month,
  summary,
}: {
  year: number;
  month: number;
  summary: MonthSummary;
}) {
  const {
    days,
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
    avgDailyRequiredMinutes,
    workedDayExpectedMinutes,
    workdDayVsRequiredDiffMinutes,
    neededMinutes,
    neededDailyMinutes,
  } = summary;
  const neededDailyLabel =
    neededDailyMinutes === null ? "-" : minutesToHHMM(neededDailyMinutes);

  return (
    <div className="bg-white rounded-2xl px-6 py-5 shadow-sm flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: "평일 수",
            value: weekdayCount,
            unit: "일",
            dates: null,
          },
          {
            label: "휴일 수",
            value: holidayCount,
            unit: "일",
            dates: holidayDates,
          },
          {
            label: "근무일 수",
            value: workdayCount,
            unit: "일",
            dates: null,
          },
        ].map(({ label, value, unit, dates }) => (
          <div
            key={label}
            className="relative bg-gray-100 rounded-xl px-2 py-3 text-center"
          >
            <p className="text-[11px] text-gray-500 mb-1 flex items-center justify-center gap-1">
              {label}
              {dates && dates.length > 0 && (
                <span className="group cursor-default">
                  <Info size={12} className="text-gray-500" />
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-28 bg-gray-700 text-white text-[10px] rounded-lg px-2.5 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 flex flex-col gap-1">
                    {dates.map((d) => (
                      <span key={d}>
                        {month + 1}/{d}({getDayLabel(year, month, d)})
                      </span>
                    ))}
                  </span>
                </span>
              )}
            </p>
            <p className="flex items-baseline justify-center gap-0.5">
              <span className="text-xl font-bold text-gray-900">
                {value}
              </span>
              <span className="text-sm font-medium text-gray-500 -translate-y-0.5">
                {unit}
              </span>
            </p>
          </div>
        ))}
      </div>

      <hr className="border-gray-200" />

      <div className="grid grid-cols-2 gap-3">
        {[
          {
            label: "기준 시간",
            value: minutesToHHMM(workdayRequiredMinutes),
            cn: "text-blue-600",
            tooltip: (
              <>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">
                    전체 일 수 {days}일
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">÷ 7일 × 40h</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">최초 기준 시간</span>
                  <span>{minutesToHHMM(requiredMinutes)}</span>
                </div>
                <div className="border-t border-gray-500 my-0.5" />
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">
                    휴일 ({holidayCount}일 × 8h)
                  </span>
                  <span>{minutesToHHMM(holidayCount * 480)}</span>
                </div>
                <div className="border-t border-gray-500 my-0.5" />
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">기준 시간</span>
                  <span>{minutesToHHMM(workdayRequiredMinutes)}</span>
                </div>
              </>
            ),
          },
          {
            label: remainMinutes >= 0 ? "잔여 시간" : "초과 시간",
            value: minutesToHHMM(Math.abs(remainMinutes)),
            cn: "text-red-600",
            tooltip: (
              <>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">기준 시간</span>
                  <span>{minutesToHHMM(workdayRequiredMinutes)}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">누적 시간</span>
                  <span>{minutesToHHMM(adjustedTotalMinutes)}</span>
                </div>
                <div className="border-t border-gray-500 my-0.5" />
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">
                    {remainMinutes >= 0 ? "잔여" : "초과"} 시간
                  </span>
                  <span>{minutesToHHMM(Math.abs(remainMinutes))}</span>
                </div>
              </>
            ),
          },
        ].map(({ label, value, cn, tooltip }) => (
          <div
            key={label}
            className="relative bg-gray-100 rounded-xl px-2 py-3 text-center"
          >
            <p className="text-[11px] text-gray-500 mb-1 flex items-center justify-center gap-1">
              {label}
              <span className="group cursor-default">
                <Info size={12} className="text-gray-500" />
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 -mb-2 w-[150px] bg-gray-700 text-white text-[10px] rounded-lg px-2.5 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 flex flex-col gap-1">
                  {tooltip}
                </span>
              </span>
            </p>
            <p className={`text-xl font-bold ${cn}`}>{value}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: "실근로 시간",
            value: minutesToHHMM(actualWorkedMinutes),
            cn: "text-orange-600",
            tooltip: (
              <>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">출퇴근 차이</span>
                  <span>입력값 합산</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">휴게시간</span>
                  <span>입력값 차감</span>
                </div>
                {leaveOverlapMinutes > 0 && (
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-300">휴가와 겹침</span>
                    <span>-{minutesToHHMM(leaveOverlapMinutes)}</span>
                  </div>
                )}
                <div className="border-t border-gray-500 my-0.5" />
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">실근로 시간</span>
                  <span>{minutesToHHMM(actualWorkedMinutes)}</span>
                </div>
              </>
            ),
          },
          {
            label: "기타 시간",
            value: minutesToHHMM(adjustedBonusMinutes),
            cn: "text-purple-700",
            tooltip: (
              <>
                {[
                  {
                    label: "연차",
                    count: bonusTypeCounts.annual,
                    mins: 480,
                  },
                  {
                    label: "반차",
                    count: bonusTypeCounts.half,
                    mins: 240,
                  },
                  {
                    label: "반반차",
                    count: bonusTypeCounts.quarter,
                    mins: 120,
                  },
                ].map(({ label, count, mins }) => (
                  <div key={label} className="flex justify-between gap-3">
                    <span className="text-gray-300">{label}</span>
                    <span>
                      {count}일 ({minutesToHHMM(count * mins)})
                    </span>
                  </div>
                ))}
                <div className="border-t border-gray-500 my-0.5" />
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">기타 합계</span>
                  <span>{minutesToHHMM(adjustedBonusMinutes)}</span>
                </div>
              </>
            ),
          },
          {
            label: "누적 시간",
            value: minutesToHHMM(adjustedTotalMinutes),
            cn: "text-green-600",
            tooltip: (
              <>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">실근로 시간</span>
                  <span>{minutesToHHMM(actualWorkedMinutes)}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">기타 시간</span>
                  <span>{minutesToHHMM(adjustedBonusMinutes)}</span>
                </div>
                <div className="border-t border-gray-500 my-0.5" />
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">누적 시간</span>
                  <span>{minutesToHHMM(adjustedTotalMinutes)}</span>
                </div>
              </>
            ),
          },
        ].map(({ label, value, cn, tooltip }) => (
          <div
            key={label}
            className="relative bg-gray-100 rounded-xl px-2 py-3 text-center"
          >
            <p className="text-[11px] text-gray-500 mb-1 flex items-center justify-center gap-1">
              {label}
              <span className="group cursor-default">
                <Info size={12} className="text-gray-500" />
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 -mb-2 w-[150px] bg-gray-700 text-white text-[10px] rounded-lg px-2.5 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 flex flex-col gap-1">
                  {tooltip}
                </span>
              </span>
            </p>
            <p className={`text-xl font-bold ${cn}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 text-[11px] text-gray-500">
        <hr className="flex-1 border-gray-200" />
        월 기본 정보
        <hr className="flex-1 border-gray-200" />
      </div>

      <div className="relative bg-gray-100 rounded-xl px-2 py-3 text-center">
        <p className="text-[11px] text-gray-500 mb-1 flex items-center justify-center gap-1">
          월 계산법 여유/부족 시간
          <span className="group cursor-default">
            <Info size={12} className="text-gray-500" />
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 -mb-2 w-72 bg-gray-700 text-white text-[10px] rounded-lg px-2.5 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-sky-400 grid place-items-center text-[10px] font-bold text-white flex-shrink-0 leading-none">
                  1
                </span>
                <span className="text-white">총 가정 시간</span>
              </div>
              <div className="flex justify-between gap-3 pl-5">
                <span className="text-gray-300">평일 수</span>
                <span>{weekdayCount}일</span>
              </div>
              <div className="flex justify-between gap-3 pl-5">
                <span className="text-gray-300">× 하루 가정 시간</span>
                <span>08:00</span>
              </div>
              <div className="flex justify-between gap-3 pl-5">
                <span className="text-white">= 총 가정 시간</span>
                <span>{minutesToHHMM(weekdayStandardMinutes)}</span>
              </div>

              <div className="border-t border-gray-500 my-0.5" />

              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-indigo-400 grid place-items-center text-[10px] font-bold text-white flex-shrink-0 leading-none">
                    2
                  </span>
                  <span className="text-white">최초 기준 시간</span>
                </span>
                <span>{minutesToHHMM(requiredMinutes)}</span>
              </div>

              <div className="border-t border-gray-500 my-0.5" />

              <div className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-emerald-500 grid place-items-center flex-shrink-0">
                    <Equal
                      size={11}
                      strokeWidth={2.5}
                      className="block"
                    />
                  </span>
                  <span className="text-white">
                    총 가정 시간 − 최초 기준 시간
                  </span>
                </span>
                <div className="flex justify-between items-center pl-5">
                  <span className="text-white">
                    = 월 계산법 여유/부족 시간
                  </span>
                  <span>
                    {weekdayVsRequiredDiffMinutes >= 0 ? "+" : "-"}
                    {minutesToHHMM(
                      Math.abs(weekdayVsRequiredDiffMinutes)
                    )}
                  </span>
                </div>
              </div>
            </span>
          </span>
        </p>
        <p
          className={`text-xl font-bold ${
            weekdayVsRequiredDiffMinutes > 0
              ? "text-green-600"
              : weekdayVsRequiredDiffMinutes < 0
              ? "text-red-600"
              : "text-gray-900"
          }`}
        >
          {weekdayVsRequiredDiffMinutes >= 0 ? "+" : "-"}
          {minutesToHHMM(Math.abs(weekdayVsRequiredDiffMinutes))}
        </p>
      </div>
      <div className="relative bg-gray-100 rounded-xl px-2 py-3 text-center">
        <p className="text-[11px] text-gray-500 mb-1 flex items-center justify-center gap-1">
          하루 기대 시간
          <span className="group cursor-default">
            <Info size={12} className="text-gray-500" />
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 -mb-2 w-72 bg-gray-700 text-white text-[10px] rounded-lg px-2.5 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-sky-400 grid place-items-center text-[10px] font-bold text-white flex-shrink-0 leading-none">
                    1
                  </span>
                  <span className="text-white">기준 시간</span>
                </span>
                <span>{minutesToHHMM(workdayRequiredMinutes)}</span>
              </div>

              <div className="border-t border-gray-500 my-0.5" />

              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-indigo-400 grid place-items-center text-[10px] font-bold text-white flex-shrink-0 leading-none">
                    2
                  </span>
                  <span className="text-white">근무일 수</span>
                </span>
                <span>{workdayCount}일</span>
              </div>

              <div className="border-t border-gray-500 my-0.5" />

              <div className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-emerald-500 grid place-items-center flex-shrink-0">
                    <Equal
                      size={11}
                      strokeWidth={2.5}
                      className="block"
                    />
                  </span>
                  <span className="text-white">
                    기준 시간 ÷ 근무일 수
                  </span>
                </span>
                <div className="flex justify-between items-center pl-5">
                  <span className="text-white">
                    = 하루 기대 시간 (올림)
                  </span>
                  <span>{minutesToHHMM(avgDailyRequiredMinutes)}</span>
                </div>
              </div>
            </span>
          </span>
        </p>
        <p className={`text-xl font-bold`}>
          {minutesToHHMM(avgDailyRequiredMinutes)}
        </p>
      </div>

      <div className="flex items-center gap-3 text-[11px] text-gray-500">
        <hr className="flex-1 border-gray-200" />
        내 근무 현황
        <hr className="flex-1 border-gray-200" />
      </div>

      <div className="relative bg-gray-100 rounded-xl px-2 py-3 text-center">
        <p className="text-[11px] text-gray-500 mb-1 flex items-center justify-center gap-1">
          기대 대비 초과/미달 누적 시간
          <span className="group cursor-default">
            <Info size={12} className="text-gray-500" />
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 -mb-2 w-72 bg-gray-700 text-white text-[10px] rounded-lg px-2.5 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-sky-400 grid place-items-center text-[10px] font-bold text-white flex-shrink-0 leading-none">
                    1
                  </span>
                  <span className="text-white">누적 시간</span>
                </span>
                <span>{minutesToHHMM(adjustedTotalMinutes)}</span>
              </div>

              <div className="border-t border-gray-500 my-0.5" />

              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-indigo-400 grid place-items-center text-[10px] font-bold text-white flex-shrink-0 leading-none">
                  2
                </span>
                <span className="text-white">누적 기대 시간</span>
              </div>
              <div className="flex justify-between gap-3 pl-5">
                <span className="text-gray-300">기준 시간</span>
                <span>{minutesToHHMM(workdayRequiredMinutes)}</span>
              </div>
              <div className="flex justify-between gap-3 pl-5">
                <span className="text-gray-300">
                  × 근무일 중 결과 존재일 수 / 근무일 수
                </span>
                <span>
                  {workedDayCount}일 / {workdayCount}일
                </span>
              </div>
              <div className="flex justify-between gap-3 pl-5">
                <span className="text-white">= 누적 기대 시간</span>
                <span>{minutesToHHMM(workedDayExpectedMinutes)}</span>
              </div>

              <div className="border-t border-gray-500 my-0.5" />

              <div className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-emerald-500 grid place-items-center flex-shrink-0">
                    <Equal
                      size={11}
                      strokeWidth={2.5}
                      className="block"
                    />
                  </span>
                  <span className="text-white">
                    누적 시간 − 누적 기대 시간
                  </span>
                </span>
                <div className="flex justify-between items-center pl-5">
                  <span className="text-white">
                    = 기대 대비 초과/미달 누적 시간
                  </span>
                  <span>
                    {workdDayVsRequiredDiffMinutes >= 0 ? "+" : "-"}
                    {minutesToHHMM(
                      Math.abs(workdDayVsRequiredDiffMinutes)
                    )}
                  </span>
                </div>
              </div>
            </span>
          </span>
        </p>
        <p
          className={`text-xl font-bold ${
            workdDayVsRequiredDiffMinutes > 0
              ? "text-green-600"
              : workdDayVsRequiredDiffMinutes < 0
              ? "text-red-600"
              : "text-gray-900"
          }`}
        >
          {workdDayVsRequiredDiffMinutes >= 0 ? "+" : "-"}
          {minutesToHHMM(Math.abs(workdDayVsRequiredDiffMinutes))}
        </p>
      </div>
      <div className="relative bg-gray-100 rounded-xl px-2 py-3 text-center">
        <p className="text-[11px] text-gray-500 mb-1 flex items-center justify-center gap-1">
          남은 근무일 하루 기대 시간
          <span className="group cursor-default">
            <Info size={12} className="text-gray-500" />
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 -mb-2 w-72 bg-gray-700 text-white text-[10px] rounded-lg px-2.5 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-sky-400 grid place-items-center text-[10px] font-bold text-white flex-shrink-0 leading-none">
                    1
                  </span>
                  <span className="text-white">잔여 시간</span>
                </span>
                <span>{minutesToHHMM(neededMinutes)}</span>
              </div>

              <div className="border-t border-gray-500 my-0.5" />

              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-indigo-400 grid place-items-center text-[10px] font-bold text-white flex-shrink-0 leading-none">
                  2
                </span>
                <span className="text-white">남은 근무일 수</span>
              </div>
              <div className="flex justify-between gap-3 pl-5">
                <span className="text-gray-300">근무일 수</span>
                <span>{workdayCount}일</span>
              </div>
              <div className="flex justify-between gap-3 pl-5">
                <span className="text-gray-300">
                  − 근무일 중 결과 존재일 수
                </span>
                <span>{workedDayCount}일</span>
              </div>
              <div className="flex justify-between gap-3 pl-5">
                <span className="text-white">= 남은 근무일 수</span>
                <span>{remainingDayCount}일</span>
              </div>

              <div className="border-t border-gray-500 my-0.5" />

              <div className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-emerald-500 grid place-items-center flex-shrink-0">
                    <Equal
                      size={11}
                      strokeWidth={2.5}
                      className="block"
                    />
                  </span>
                  <span className="text-white">
                    잔여 시간 ÷ 남은 근무일 수
                  </span>
                </span>
                <div className="flex justify-between items-center pl-5">
                  <span className="text-white">
                    = 남은 근무일 하루 기대 시간 (올림)
                  </span>
                  <span>{neededDailyLabel}</span>
                </div>
              </div>
            </span>
          </span>
        </p>
        <p className="text-xl font-bold text-gray-900">
          {neededDailyLabel}
        </p>
      </div>

      <hr className="border-gray-200" />

      <div className="grid grid-cols-2 gap-3">
        {[
          {
            label: "연장 한도 시간",
            value: minutesToHHMM(limitedMinutes),
            cn: "text-gray-900",
            tooltip: (
              <>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">
                    전체 일 수 {days}일
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">÷ 7일 × 12h</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">연장 한도 시간</span>
                  <span>{minutesToHHMM(limitedMinutes)}</span>
                </div>
              </>
            ),
          },
          {
            label: "연장 시간",
            value: minutesToHHMM(overtimeMinutes),
            cn: "text-gray-900",
            tooltip: (
              <>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">실근로 시간</span>
                  <span>{minutesToHHMM(actualWorkedMinutes)}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">최초 기준 시간</span>
                  <span>{minutesToHHMM(requiredMinutes)}</span>
                </div>
                <div className="border-t border-gray-500 my-0.5" />
                <div className="flex justify-between gap-3">
                  <span className="text-gray-300">연장 시간</span>
                  <span>{minutesToHHMM(overtimeMinutes)}</span>
                </div>
              </>
            ),
          },
        ].map(({ label, value, cn, tooltip }) => (
          <div
            key={label}
            className="relative bg-gray-100 rounded-xl px-2 py-3 text-center"
          >
            <p className="text-[11px] text-gray-500 mb-1 flex items-center justify-center gap-1">
              {label}
              <span className="group cursor-default">
                <Info size={12} className="text-gray-500" />
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 -mb-2 w-[150px] bg-gray-700 text-white text-[10px] rounded-lg px-2.5 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 flex flex-col gap-1">
                  {tooltip}
                </span>
              </span>
            </p>
            <p className={`text-xl font-bold ${cn}`}>{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
