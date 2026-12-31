/** 근무한 달에 따라 달라지는 계산 규칙 */
export interface WorkPolicy {
  /** 적용 시작 월 (YYYY-MM) */
  from: string;
  /** 반차·반반차는 부재 시간을 입력해야 반영하고, 출퇴근과 겹친 시간은 실근로에서 제외 */
  leaveTimeRequired: boolean;
  /** 점심 휴게(12:00~13:00) 고정. 수정·삭제할 수 없음 (주말근무·휴일근무 제외) */
  fixedLunch: boolean;
  /** 휴게시간끼리 겹치면 겹친 시간은 한 번만 차감. false면 각각 차감 */
  mergeBreaks: boolean;
  /** 필요한 휴게시간 상한(분). 4시간 이상 30분, 8시간 이상 1시간 */
  maxRequiredBreak: number;
  /** 규칙에 맞지 않는 이유(의무근로시간, 하루 4시간 미만, 휴게 부족)를 표시 */
  showWarnings: boolean;
  /** 의무근로시간: 출근 가능 시간대와 가장 이른 퇴근 시각. 벗어나면 경고 (없으면 null) */
  mandatoryHours: { startFrom: string; startTo: string; endFrom: string } | null;
}

// 규칙이 바뀌면 기존 항목은 두고 새 항목을 추가. 적는 순서는 상관없음 (from으로 고름)
const POLICIES: WorkPolicy[] = [
  {
    from: "2027-01",
    leaveTimeRequired: true,
    fixedLunch: true,
    mergeBreaks: true,
    maxRequiredBreak: 60,
    showWarnings: true,
    mandatoryHours: { startFrom: "09:00", startTo: "11:00", endFrom: "16:00" },
  },
  {
    from: "0000-01",
    leaveTimeRequired: false,
    fixedLunch: false,
    mergeBreaks: false,
    maxRequiredBreak: Infinity,
    showWarnings: false,
    mandatoryHours: null,
  },
];

/** month는 0부터 시작 (0 = 1월) */
export function getPolicy(year: number, month: number): WorkPolicy {
  const target = `${year}-${String(month + 1).padStart(2, "0")}`;
  // 이미 시작한 규칙 중 가장 최근에 시작한 것
  return POLICIES.filter((p) => p.from <= target).reduce((latest, p) =>
    p.from > latest.from ? p : latest
  );
}
