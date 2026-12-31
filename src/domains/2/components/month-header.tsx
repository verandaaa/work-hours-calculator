import Link from "next/link";
import { LinearProgress } from "@mui/material";
import { MonthSummary } from "@/domains/2/utils/month-calc";
import { getMonthPath, minutesToHHMM } from "@/domains/2/utils/util";

/** 맨 위 파란 카드: 달 이동, 누적·잔여 시간. month는 0부터 시작 (0 = 1월) */
export default function MonthHeader({
  year,
  month,
  summary,
}: {
  year: number;
  month: number;
  summary: MonthSummary;
}) {
  const {
    workdayRequiredMinutes,
    progressPct,
    isDone,
    adjustedTotalMinutes,
    remainMinutes,
    workdDayVsRequiredDiffMinutes,
  } = summary;

  const prevMonthPath =
    month === 0 ? getMonthPath(year - 1, 11) : getMonthPath(year, month - 1);
  const nextMonthPath =
    month === 11 ? getMonthPath(year + 1, 0) : getMonthPath(year, month + 1);

  return (
    <div className="bg-blue-600 rounded-2xl px-7 py-6 text-white shadow-lg">
      <div className="flex items-center justify-between mb-1">
        <Link
          href={prevMonthPath}
          scroll={false}
          aria-label="이전 달"
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors text-white/80 hover:text-white text-lg"
        >
          ‹
        </Link>
        <div className="text-center">
          <p className="text-xl font-bold">
            {year}년 {month + 1}월
          </p>
        </div>
        <Link
          href={nextMonthPath}
          scroll={false}
          aria-label="다음 달"
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors text-white/80 hover:text-white text-lg"
        >
          ›
        </Link>
      </div>
      <p className="text-center text-sm opacity-85 mt-1 mb-4">
        기준 시간: {minutesToHHMM(workdayRequiredMinutes)}
      </p>
      <LinearProgress
        variant="determinate"
        value={progressPct}
        sx={{
          height: 10,
          borderRadius: 5,
          mb: 1.5,
          bgcolor: "rgba(255,255,255,0.2)",
          "& .MuiLinearProgress-bar": {
            bgcolor: isDone ? "#a5d6a7" : "#fff",
          },
        }}
      />
      <div className="flex justify-between text-sm mt-1.5">
        <span>✅ 누적 시간 : {minutesToHHMM(adjustedTotalMinutes)}</span>
        <span>
          {isDone
            ? "🎉 달성 완료!"
            : `⏳ 잔여 시간 : ${minutesToHHMM(remainMinutes)}`}
        </span>
      </div>
      <div className="text-center text-sm mt-1">
        <span>
          {workdDayVsRequiredDiffMinutes >= 0 ? "📈" : "📉"} 기대 대비
          초과/미달 누적 시간 :{" "}
          {workdDayVsRequiredDiffMinutes >= 0 ? "+" : "-"}
          {minutesToHHMM(Math.abs(workdDayVsRequiredDiffMinutes))}
        </span>
      </div>
    </div>
  );
}
