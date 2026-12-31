"use client";

import { useEffect, useMemo, useState } from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import BottomMenu from "@/domains/2/components/bottom-menu";
import DayRow from "@/domains/2/components/day-row";
import MonthHeader from "@/domains/2/components/month-header";
import MonthStats from "@/domains/2/components/month-stats";
import WorkHoursSkeleton from "@/domains/2/components/work-hours-skeleton";
import { getDefaultRecord } from "@/domains/2/constants/constant";
import { getPolicy } from "@/domains/2/constants/policy";
import { useMonthRecords } from "@/domains/2/hooks/use-month-records";
import { calcMonthSummary } from "@/domains/2/utils/month-calc";

/** month는 0부터 시작 (0 = 1월) */
export default function WorkHoursTracker({
  year,
  month,
}: {
  year: number;
  month: number;
}) {
  const today = new Date();
  const isCurrentMonth =
    year === today.getFullYear() && month === today.getMonth();

  const { records, mounted, actions, reload } = useMonthRecords(year, month);
  const [expandedDay, setExpandedDay] = useState<number | null>(null);

  useEffect(() => {
    setExpandedDay(null);
  }, [year, month]);

  const policy = getPolicy(year, month);
  const summary = useMemo(
    () => calcMonthSummary(policy, year, month, records),
    [policy, year, month, records]
  );

  if (!mounted) return <WorkHoursSkeleton />;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <div className="min-h-screen bg-gray-100 px-[6px] py-2">
        <div className="max-w-md mx-auto flex flex-col gap-4">
          <MonthHeader year={year} month={month} summary={summary} />

          <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
            <div className="grid grid-cols-[44px_1fr_1fr_1fr_34px_48px] px-2 py-3 bg-gray-50 border-b border-gray-200">
              {["날짜", "출근", "퇴근", "유형", "상세", "결과"].map((h, i) => (
                <span
                  key={i}
                  className={`text-xs font-bold text-gray-500 ${
                    i === 0 ? "text-left" : "text-center"
                  }`}
                >
                  {h}
                </span>
              ))}
            </div>

            {Array.from({ length: summary.days }, (_, i) => i + 1).map(
              (day) => (
                <DayRow
                  key={day}
                  year={year}
                  month={month}
                  day={day}
                  policy={policy}
                  rec={records[day] ?? getDefaultRecord()}
                  stat={summary.dayStats[day]}
                  avgDailyRequiredMinutes={summary.avgDailyRequiredMinutes}
                  isToday={isCurrentMonth && today.getDate() === day}
                  isExpanded={expandedDay === day}
                  onExpandedChange={(expanded) =>
                    setExpandedDay(expanded ? day : null)
                  }
                  actions={actions}
                />
              )
            )}
          </div>

          <MonthStats year={year} month={month} summary={summary} />
        </div>

        <BottomMenu year={year} month={month} onImported={reload} />
      </div>
    </LocalizationProvider>
  );
}
