/**
 * 상세 칸(▼)에 나오는 메시지.
 * 실제 표시(day-rules.ts)와 이용 안내 > 계산 기준(criteria.ts)에서 같은 문구를 사용
 */
export const DAY_MESSAGES = {
  startOutOfRange: () => "출근 시간 벗어남",
  endOutOfRange: () => "퇴근 시간 벗어남",
  mandatoryMissing: () => "의무 근로 시간 불충족",
  shortWork: () => "하루 최소 근로 4시간 미달",
  breakMissing: () => "휴게시간 부족",
  leavePending: () => "부재 시간 미입력",
  leaveOverlap: () => "부재 시간과 출퇴근 겹침 (실근로에서 제외)",
};
