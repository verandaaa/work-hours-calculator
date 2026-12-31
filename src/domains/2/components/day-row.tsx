import { MenuItem, Select, SelectChangeEvent } from "@mui/material";
import { TimeField } from "@mui/x-date-pickers/TimeField";
import DayDetail from "@/domains/2/components/day-detail";
import {
  DEFAULT_BREAKS,
  WEEKEND_TYPES,
  WORK_TYPES,
} from "@/domains/2/constants/constant";
import { WorkPolicy } from "@/domains/2/constants/policy";
import type { DayActions } from "@/domains/2/hooks/use-month-records";
import {
  BreakTime,
  DayRecord,
  DayStat,
  WeekendTypeValue,
  WorkTypeValue,
} from "@/domains/2/types/type";
import {
  applyFixedLunch,
  getLeaveMinutes,
  isLunchFixed,
} from "@/domains/2/utils/day-calc";
import {
  getDayWarnings,
  getLeaveNotices,
  getMissingBreakMinutes,
} from "@/domains/2/utils/day-rules";
import { dayjsToStr, strToDayjs } from "@/domains/2/utils/time-field";
import {
  getDayLabel,
  isWeekend,
  minutesToHHMM,
} from "@/domains/2/utils/util";

const timeFieldSx = {
  width: 64,
  "& .MuiInputBase-root": { padding: 0, borderRadius: "6px" },
  "& input": { fontSize: 13, padding: "4px 6px", textAlign: "center" },
};

const SELECT_TYPE_STYLES: Record<
  string,
  { color: string; bg: string; border: string }
> = {
  work: { color: "#374151", bg: "transparent", border: "" },
  annual: { color: "#0369a1", bg: "#f8fbff", border: "#93c5fd" },
  half: { color: "#0369a1", bg: "#f8fbff", border: "#93c5fd" },
  quarter: { color: "#0369a1", bg: "#f8fbff", border: "#93c5fd" },
  holiday: { color: "#0369a1", bg: "#f8fbff", border: "#93c5fd" },
  weekend: { color: "#374151", bg: "transparent", border: "" },
  holidayWork: { color: "#0369a1", bg: "#f8fbff", border: "#93c5fd" },
  weekendWork: { color: "#0369a1", bg: "#f8fbff", border: "#93c5fd" },
};

const getSelectSx = (type: string) => {
  const s = SELECT_TYPE_STYLES[type] ?? SELECT_TYPE_STYLES.work;
  return {
    width: 64,
    fontSize: 12,
    fontWeight: 500,
    borderRadius: "6px",
    color: s.color,
    bgcolor: s.bg,
    "&.MuiInputBase-root": { margin: "0 2px" },
    "& .MuiSelect-select": {
      padding: "5px 8px",
      paddingLeft: "6px !important",
      paddingRight: "6px !important",
      textAlign: "center",
      lineHeight: 1.5,
    },
    "& svg": {
      display: "none",
    },
    "& .MuiSelect-icon": { right: 2, color: s.color },
    "& .MuiOutlinedInput-notchedOutline": s.border
      ? { borderColor: s.border }
      : {},
    "&:hover .MuiOutlinedInput-notchedOutline": s.border
      ? { borderColor: s.border }
      : {},
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": s.border
      ? { borderColor: s.border }
      : {},
  };
};

function isBreakModified(breaks: BreakTime[]) {
  return (
    breaks.length !== DEFAULT_BREAKS.length ||
    breaks.some(
      (b, i) =>
        b.start !== DEFAULT_BREAKS[i].start || b.end !== DEFAULT_BREAKS[i].end
    )
  );
}

/** 표의 하루 한 줄. month는 0부터 시작 (0 = 1월) */
export default function DayRow({
  year,
  month,
  day,
  policy,
  rec,
  stat,
  avgDailyRequiredMinutes,
  isToday,
  isExpanded,
  onExpandedChange,
  actions,
}: {
  year: number;
  month: number;
  day: number;
  policy: WorkPolicy;
  rec: Partial<DayRecord>;
  stat: DayStat;
  avgDailyRequiredMinutes: number;
  isToday: boolean;
  isExpanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  actions: DayActions;
}) {
  const label = getDayLabel(year, month, day);
  const weekend = isWeekend(year, month, day);
  const type = rec.type ?? "work";
  const weekendType = rec.weekendType ?? "weekend";
  const isWeekendOff = weekend && weekendType === "weekend";
  const isFullDay = type === "annual" || type === "holiday";
  const isLocked = isWeekendOff || isFullDay;
  const lunchFixed = isLunchFixed(policy, rec, weekend);
  const dayBreaks = applyFixedLunch(lunchFixed, rec.breaks ?? DEFAULT_BREAKS);
  const leaveMinutes = weekend ? null : getLeaveMinutes(policy, type);
  const missingBreakMinutes = getMissingBreakMinutes(
    policy,
    rec.start,
    rec.end,
    dayBreaks,
    stat.leaveOverlap
  );
  const warnings = getDayWarnings(
    policy,
    rec,
    stat.worked,
    missingBreakMinutes,
    !weekend
  );
  const leaveNotices = weekend ? [] : getLeaveNotices(policy, rec);
  const dayTextCn =
    label === "일"
      ? "text-red-600"
      : label === "토"
      ? "text-blue-600"
      : "text-gray-900";
  const rowBg = isToday
    ? "bg-blue-50"
    : isWeekendOff
    ? "bg-gray-50"
    : "bg-white";
  // 상세 칸(▼)을 기본값에서 바꾼 날: 휴게시간을 바꿨거나 부재 시간을 입력함
  const isDetailModified =
    isBreakModified(dayBreaks) || (leaveMinutes !== null && !!rec.leaveStart);
  // 여러 개에 해당하면 빨간 점, 노란 점, 파란 점 순으로 하나만 표시
  const dotColor =
    missingBreakMinutes > 0 || warnings.length > 0
      ? "bg-red-400"
      : leaveNotices.length > 0
      ? "bg-amber-400"
      : isDetailModified
      ? "bg-blue-400"
      : null;

  return (
    <div className={`border-b border-gray-200 ${rowBg}`}>
      <div className="grid grid-cols-[44px_1fr_1fr_1fr_34px_48px] items-center px-2 py-[6px]">
        <div className="flex items-center gap-0.5">
          <span
            className={`text-sm ${
              isToday ? "font-bold" : "font-medium"
            } ${dayTextCn}`}
          >
            {day}
          </span>
          <span className={`text-[11px] ${dayTextCn}`}>
            ({label})
          </span>
        </div>
        <div className="flex justify-center">
          {isLocked ? (
            <span className="text-xs text-gray-400">-</span>
          ) : (
            <TimeField
              value={strToDayjs(rec.start)}
              onChange={(v) =>
                actions.setField(day, "start", dayjsToStr(v))
              }
              format="HH:mm"
              size="small"
              slotProps={{ textField: { sx: timeFieldSx } }}
            />
          )}
        </div>
        <div className="flex justify-center">
          {isLocked ? (
            <span className="text-xs text-gray-400">-</span>
          ) : (
            <TimeField
              value={strToDayjs(rec.end)}
              onChange={(v) => actions.setField(day, "end", dayjsToStr(v))}
              format="HH:mm"
              size="small"
              slotProps={{ textField: { sx: timeFieldSx } }}
            />
          )}
        </div>
        <div className="flex justify-center">
          {weekend ? (
            <Select
              value={weekendType}
              onChange={(e: SelectChangeEvent) => {
                const newWeekendType = e.target.value as WeekendTypeValue;
                actions.setWeekendType(day, newWeekendType);
                if (newWeekendType === "weekend") onExpandedChange(false);
              }}
              size="small"
              sx={getSelectSx(
                weekendType === "work" ? "weekendWork" : weekendType
              )}
            >
              {WEEKEND_TYPES.map((t) => (
                <MenuItem key={t.value} value={t.value}>
                  {t.label}
                </MenuItem>
              ))}
            </Select>
          ) : (
            <Select
              value={type}
              onChange={(e: SelectChangeEvent) => {
                const newType = e.target.value as WorkTypeValue;
                if (newType === "annual" || newType === "holiday")
                  onExpandedChange(false);
                else if (getLeaveMinutes(policy, newType) !== null)
                  onExpandedChange(true);
                actions.setType(day, newType);
              }}
              size="small"
              sx={getSelectSx(type)}
            >
              {WORK_TYPES.map((t) => (
                <MenuItem key={t.value} value={t.value}>
                  {t.label}
                </MenuItem>
              ))}
            </Select>
          )}
        </div>
        <div className="flex justify-center">
          {!isLocked ? (
            <button
              onClick={() => onExpandedChange(!isExpanded)}
              className="relative text-[10px] text-gray-400 hover:text-gray-600"
            >
              {isExpanded ? "▲" : "▼"}
              {dotColor && (
                <span
                  className={`absolute -top-0.5 -right-1 w-1.5 h-1.5 ${dotColor} rounded-full`}
                />
              )}
            </button>
          ) : (
            <span className="text-xs text-gray-400">-</span>
          )}
        </div>
        <div className="flex justify-center items-center">
          {stat.total === 0 ||
          isWeekendOff ||
          (!weekend && type === "holiday") ||
          (!weekend &&
            type === "holidayWork" &&
            stat.worked === 0) ? (
            <span className="text-xs text-gray-400">-</span>
          ) : (
            <span
              className={`text-xs font-semibold px-1.5 py-0.5 rounded-lg ${
                weekend || type === "holidayWork"
                  ? "text-amber-700 bg-amber-50"
                  : stat.total >= avgDailyRequiredMinutes
                  ? "text-green-800 bg-green-50"
                  : "text-red-600 bg-red-50"
              }`}
            >
              {minutesToHHMM(
                !weekend && type === "holidayWork"
                  ? stat.worked
                  : stat.total
              )}
            </span>
          )}
        </div>
      </div>

      {isExpanded && !isLocked && (
        <DayDetail
          day={day}
          rec={rec}
          dayBreaks={dayBreaks}
          lunchFixed={lunchFixed}
          leaveMinutes={leaveMinutes}
          warnings={warnings}
          leaveNotices={leaveNotices}
          actions={actions}
        />
      )}
    </div>
  );
}
