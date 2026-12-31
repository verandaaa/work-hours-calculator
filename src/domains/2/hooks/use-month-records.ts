import { useEffect, useMemo, useState } from "react";
import { DEFAULT_BREAKS, getDefaultRecord } from "@/domains/2/constants/constant";
import {
  DayRecord,
  MonthRecords,
  WeekendTypeValue,
  WorkTypeValue,
} from "@/domains/2/types/type";
import { loadRecords, saveRecords } from "@/domains/2/utils/storage";

// 첫 접속(서버 렌더링 결과와 맞춰야 하는 시점)이 끝났는지 여부.
// 이후 달을 이동할 때는 저장된 기록을 바로 읽어 빈 화면 없이 표시
let isHydrated = false;

const copyDefaultBreaks = () => DEFAULT_BREAKS.map((b) => ({ ...b }));

export type DayActions = ReturnType<typeof createDayActions>;

function createDayActions(
  setRecords: React.Dispatch<React.SetStateAction<MonthRecords>>
) {
  const setField = (
    day: number,
    field: keyof DayRecord,
    value: string | undefined
  ) => {
    setRecords((prev) => ({
      ...prev,
      [day]: { ...getDefaultRecord(), ...prev[day], [field]: value },
    }));
  };

  const addBreak = (day: number) => {
    setRecords((prev) => {
      const rec = prev[day] ?? getDefaultRecord();
      return {
        ...prev,
        [day]: {
          ...rec,
          breaks: [
            ...(rec.breaks ?? []),
            { id: Date.now(), start: "", end: "" },
          ],
        },
      };
    });
  };

  const removeBreak = (day: number, id: number) => {
    setRecords((prev) => {
      const rec = prev[day] || {};
      return {
        ...prev,
        [day]: {
          ...rec,
          breaks: (rec.breaks ?? []).filter((b) => b.id !== id),
        },
      };
    });
  };

  const updateBreak = (
    day: number,
    id: number,
    field: "start" | "end",
    value: string | undefined
  ) => {
    setRecords((prev) => {
      const rec = prev[day] || {};
      return {
        ...prev,
        [day]: {
          ...rec,
          breaks: (rec.breaks ?? []).map((b) =>
            b.id === id ? { ...b, [field]: value ?? "" } : b
          ),
        },
      };
    });
  };

  const setWeekendType = (day: number, weekendType: WeekendTypeValue) => {
    setRecords((prev) => ({
      ...prev,
      [day]: {
        ...getDefaultRecord(),
        ...prev[day],
        weekendType,
        ...(weekendType === "weekend"
          ? {
              start: undefined,
              end: undefined,
              type: "work",
              breaks: copyDefaultBreaks(),
            }
          : {}),
      },
    }));
  };

  const setType = (day: number, type: WorkTypeValue) => {
    const isFullDay = type === "annual" || type === "holiday";
    setRecords((prev) => ({
      ...prev,
      [day]: {
        ...getDefaultRecord(),
        ...prev[day],
        type,
        leaveStart: undefined,
        ...(isFullDay
          ? { start: undefined, end: undefined, breaks: copyDefaultBreaks() }
          : {}),
      },
    }));
  };

  return {
    setField,
    addBreak,
    removeBreak,
    updateBreak,
    setWeekendType,
    setType,
  };
}

/** 한 달 기록을 불러오고, 바뀔 때마다 저장. month는 0부터 시작 (0 = 1월) */
export function useMonthRecords(year: number, month: number) {
  const [records, setRecords] = useState<MonthRecords>(() =>
    isHydrated ? loadRecords(year, month) : {}
  );
  const [mounted, setMounted] = useState(() => isHydrated);

  useEffect(() => {
    isHydrated = true;
    setRecords(loadRecords(year, month));
    setMounted(true);
  }, [year, month]);

  useEffect(() => {
    if (!mounted) return;
    saveRecords(year, month, records);
  }, [records, year, month, mounted]);

  const actions = useMemo(() => createDayActions(setRecords), []);
  const reload = () => setRecords(loadRecords(year, month));

  return { records, mounted, actions, reload };
}
