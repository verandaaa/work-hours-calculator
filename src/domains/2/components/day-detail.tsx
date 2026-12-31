import { IconButton } from "@mui/material";
import { TimeField } from "@mui/x-date-pickers/TimeField";
import { LUNCH_BREAK } from "@/domains/2/constants/constant";
import type { DayActions } from "@/domains/2/hooks/use-month-records";
import { BreakTime, DayRecord } from "@/domains/2/types/type";
import { dayjsToStr, strToDayjs } from "@/domains/2/utils/time-field";
import { shiftTime } from "@/domains/2/utils/util";

const breakTimeFieldSx = {
  width: 64,
  "& .MuiInputBase-root": { padding: 0, borderRadius: "6px" },
  "& input": { fontSize: 13, padding: "4px 6px", textAlign: "center" },
};

/** ▼를 열면 나오는 영역: 점이 뜬 이유, 휴게시간, 부재 시간 */
export default function DayDetail({
  day,
  rec,
  dayBreaks,
  lunchFixed,
  leaveMinutes,
  warnings,
  leaveNotices,
  actions,
}: {
  day: number;
  rec: Partial<DayRecord>;
  dayBreaks: BreakTime[];
  /** 점심을 수정·삭제할 수 없는 날인지 여부 */
  lunchFixed: boolean;
  /** 부재 시간을 입력하는 날이면 유형별 고정 시간(분), 아니면 null */
  leaveMinutes: number | null;
  warnings: string[];
  leaveNotices: string[];
  actions: DayActions;
}) {
  const { setField, addBreak, removeBreak, updateBreak } = actions;
  return (
    <div className="px-6 pb-3 pt-2 bg-gray-50 border-t border-dashed border-gray-200">
      {warnings.length + leaveNotices.length > 0 && (
        <ul className="flex flex-col gap-0.5 mt-1 mb-3">
          {warnings.map((w) => (
            <li
              key={w}
              className="flex items-center gap-1.5 text-[11px] font-medium text-red-500"
            >
              <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
              {w}
            </li>
          ))}
          {leaveNotices.map((n) => (
            <li
              key={n}
              className="flex items-center gap-1.5 text-[11px] font-medium text-amber-600"
            >
              <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
              {n}
            </li>
          ))}
        </ul>
      )}
      <p className="text-[11px] font-semibold text-gray-400 mb-2 mt-1">
        ☕ 휴게시간
      </p>
      <div className="flex flex-col gap-1.5">
        {dayBreaks.map((b) => {
          const isFixed = lunchFixed && b.id === LUNCH_BREAK.id;
          return (
            <div key={b.id} className="flex items-center gap-2">
              <TimeField
                value={strToDayjs(b.start)}
                disabled={isFixed}
                onChange={(v) =>
                  updateBreak(day, b.id, "start", dayjsToStr(v))
                }
                format="HH:mm"
                size="small"
                slotProps={{
                  textField: { sx: breakTimeFieldSx },
                }}
              />
              <span className="text-gray-400 text-xs">~</span>
              <TimeField
                value={strToDayjs(b.end)}
                disabled={isFixed}
                onChange={(v) =>
                  updateBreak(day, b.id, "end", dayjsToStr(v))
                }
                format="HH:mm"
                size="small"
                slotProps={{
                  textField: { sx: breakTimeFieldSx },
                }}
              />
              {!isFixed && (
                <IconButton
                  size="small"
                  onClick={() => removeBreak(day, b.id)}
                  sx={{
                    color: "#d1d5db",
                    "&:hover": { color: "#ef4444" },
                    p: 0.5,
                    fontSize: 12,
                  }}
                >
                  ✕
                </IconButton>
              )}
            </div>
          );
        })}
        <button
          onClick={() => addBreak(day)}
          className="self-start text-xs text-blue-400 hover:text-blue-600 font-medium mt-0.5"
        >
          + 추가
        </button>
      </div>
      {leaveMinutes !== null && (
        <div className="mt-3">
          <p className="text-[11px] font-semibold text-gray-400 mb-2 mt-1">
            📝 부재 시간 ({rec.type === "half" ? "반차" : "반반차"}{" "}
            {leaveMinutes / 60}시간)
          </p>
          <div className="flex items-center gap-2">
            <TimeField
              value={strToDayjs(rec.leaveStart)}
              onChange={(v) =>
                setField(day, "leaveStart", dayjsToStr(v))
              }
              format="HH:mm"
              size="small"
              slotProps={{
                textField: { sx: breakTimeFieldSx },
              }}
            />
            <span className="text-gray-400 text-xs">~</span>
            <TimeField
              value={strToDayjs(
                shiftTime(rec.leaveStart, leaveMinutes)
              )}
              disabled
              format="HH:mm"
              size="small"
              slotProps={{
                textField: { sx: breakTimeFieldSx },
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
