import { DAY_MESSAGES } from "@/domains/2/constants/messages";
import { WorkPolicy } from "@/domains/2/constants/policy";

/** 상세 칸(▼)에 나오는 메시지 설명 */
export interface MessageGuide {
  text: string;
  when: string;
  example: string;
  reason: string;
}

export interface Criterion {
  title: string;
  formulas: string[];
  /** highlight로 감싼 문구는 눈에 띄게 표시 */
  notes: (string | { highlight: string })[];
  messages?: { color: "red" | "amber"; items: MessageGuide[] };
}

/** 빨간 점 메시지. 실제로 나오는 순서와 같게 작성 */
function getRedMessages({ mandatoryHours: hours }: WorkPolicy): MessageGuide[] {
  return [
    ...(hours
      ? [
          {
            text: DAY_MESSAGES.startOutOfRange(),
            when: `${hours.startFrom} 전에 출근, 또는 '근무'인 날 ${hours.startTo} 후에 출근`,
            example: "11:30 출근",
            reason: `출근은 ${hours.startFrom}~${hours.startTo} 사이에 해야 합니다.`,
          },
          {
            text: DAY_MESSAGES.endOutOfRange(),
            when: `'근무'인 날 ${hours.endFrom} 전에 퇴근`,
            example: "10:00 출근, 15:30 퇴근",
            reason: `퇴근은 ${hours.endFrom}부터 할 수 있습니다.`,
          },
          {
            text: DAY_MESSAGES.mandatoryMissing(),
            when: `반차·반반차를 쓴 날 ${hours.startTo}~${hours.endFrom} 중 근무도 휴가도 아닌 시간이 있음 (점심시간 제외)`,
            example: "반차 09:00~13:00, 14:00 출근 → 13:00~14:00이 비어 있음",
            reason: `${hours.startTo}~${hours.endFrom} 중 휴가를 쓴 시간을 뺀 나머지는 근무로 채워야 합니다. 점심 12:00~13:00은 원래 쉬는 시간이라 확인하지 않습니다. (예: 반반차 10:00~12:00, 13:00 출근 → 경고 없음)`,
          },
        ]
      : []),
    {
      text: DAY_MESSAGES.shortWork(),
      when: "근무·반차·반반차인 날 휴게시간과 휴가를 뺀 근무가 4시간 미만",
      example: "반차 13:00~17:00, 9:00 출근, 12:00 퇴근 → 3시간 근무",
      reason:
        "취업규칙상 휴게시간을 빼고 하루 4시간 이상 근무해야 합니다. 휴가 시간은 근무로 세지 않습니다.",
    },
    {
      text: DAY_MESSAGES.breakMissing(),
      when: "휴게시간을 뺀 근무가 4시간 이상인데 휴게가 30분 미만, 또는 8시간 이상인데 1시간 미만",
      example: "반차 09:00~13:00, 13:00~18:00 근무 → 5시간 근무에 휴게 없음",
      reason:
        "취업규칙상 4시간 이상 근무하면 30분, 8시간 이상이면 1시간을 쉬어야 합니다.",
    },
  ];
}

/** 노란 점 메시지 */
function getAmberMessages(): MessageGuide[] {
  return [
    {
      text: DAY_MESSAGES.leavePending(),
      when: "반차·반반차를 선택하고 부재 시작 시간을 입력하지 않음",
      example: "반차 선택 후 부재 시간이 비어 있음",
      reason:
        "부재 시간을 입력해야 휴가 4시간·2시간이 결과에 더해집니다.",
    },
    {
      text: DAY_MESSAGES.leaveOverlap(),
      when: "부재 시간과 출퇴근 시간이 겹침",
      example: "반반차 16:00~18:00, 16:30 퇴근 → 30분 겹침",
      reason:
        "같은 시간을 휴가와 근무로 두 번 인정하지 않아서, 겹친 시간은 휴가로만 계산합니다.",
    },
  ];
}

/**
 * 이용 안내 > 계산 기준에 보여줄 규칙.
 * 계산 규칙(policy.ts, utils/*-calc.ts, day-rules.ts)을 바꾸면 여기도 함께 수정
 */
export function getCriteria(policy: WorkPolicy): Criterion[] {
  return [
    {
      title: "기준 시간",
      formulas: [
        "최초 기준 시간 = 월 전체 일 수 ÷ 7일 × 40시간",
        "기준 시간 = 최초 기준 시간 − 휴일 수 × 8시간",
      ],
      notes: [
        "최초 기준 시간은 1시간 미만을 버립니다. (예: 31일 → 177시간)",
        "휴일 수는 평일 중 휴일인 날입니다.",
        "근무일 수는 평일(월~금) 수에서 휴일 수를 뺀 값입니다.",
      ],
    },
    {
      title: "유형별 처리",
      formulas: [
        "근무 = 실근로",
        "연차 = 8시간",
        "반차 = 4시간 + 실근로",
        "반반차 = 2시간 + 실근로",
        "휴일 = 기준 시간에서 8시간 제외",
      ],
      notes: ["연차·휴일·주말은 출퇴근 시간을 입력하지 않습니다."],
    },
    {
      title: "실근로 시간",
      formulas: [
        policy.leaveTimeRequired
          ? "실근로 시간 = 퇴근 − 출근 − 휴게시간 − 부재 시간과 겹친 시간"
          : "실근로 시간 = 퇴근 − 출근 − 휴게시간",
      ],
      notes: [
        "출근과 퇴근을 모두 입력해야 계산합니다.",
        "퇴근이 출근보다 이른 시각이면 다음 날 퇴근으로 계산합니다.",
      ],
    },
    {
      title: "휴게시간",
      formulas: [
        policy.fixedLunch
          ? "점심 12:00~13:00 고정 + 추가한 휴게시간"
          : "기본 12:00~13:00 (수정·추가·삭제 가능)",
      ],
      notes: [
        ...(policy.showWarnings
          ? [
              "휴게시간을 뺀 근무가 4시간 이상이면 30분, 8시간 이상이면 1시간을 쉬어야 합니다.",
              {
                highlight:
                  "※ 이 기준은 현재 확인 중이며, 확인 결과에 따라 바뀔 수 있습니다.",
              },
            ]
          : []),
        "휴게시간 도중에 출근하거나 퇴근하면 근무한 시간과 겹치는 휴게시간만 뺍니다.",
        ...(policy.fixedLunch
          ? ["점심은 수정하거나 삭제할 수 없습니다."]
          : []),
      ],
    },
    policy.leaveTimeRequired
      ? {
          title: "반차·반반차 부재 시간",
          formulas: [
            "부재 종료 = 부재 시작 + 4시간(반차) / 2시간(반반차)",
            "하루 결과 = 휴가 4시간 / 2시간 + 실근로",
          ],
          notes: [
            "부재 시작 시간을 입력하기 전에는 휴가 시간을 더하지 않습니다.",
            "출퇴근 시간과 부재 시간이 겹치면 휴가로만 인정하고 실근로에서 뺍니다. (예: 반반차 16:00~18:00, 16:30 퇴근 → 30분 제외)",
            "부재 시간 안에 휴게시간이 있으면 두 번 빼지 않습니다.",
          ],
        }
      : {
          title: "반차·반반차",
          formulas: ["하루 결과 = 휴가 4시간 / 2시간 + 실근로"],
          notes: [
            "유형을 선택하면 바로 더합니다.",
            "휴가를 쓴 시간대와 출퇴근 시간이 겹치는지는 확인하지 않습니다.",
          ],
        },
    {
      title: "누적 시간 · 잔여 시간",
      formulas: [
        "기타 시간 = 연차 + 반차 + 반반차",
        "누적 시간 = 실근로 시간 + 기타 시간",
        "잔여 시간 = 기준 시간 − 누적 시간",
      ],
      notes: [
        "누적 시간이 기준 시간 이상이면 달성 완료이고, 넘은 만큼 초과 시간으로 표시합니다.",
        "휴일은 기준 시간에서 이미 제외되어 기타 시간에 넣지 않습니다.",
      ],
    },
    {
      title: "하루 기대 시간",
      formulas: [
        "하루 기대 시간 = 기준 시간 ÷ 근무일 수",
        "남은 근무일 하루 기대 시간 = 잔여 시간 ÷ 남은 근무일 수",
      ],
      notes: [
        "두 값 모두 1분 미만을 올립니다.",
        "남은 근무일은 근무일 중 아직 결과가 없는 날입니다.",
        "일자별 결과는 하루 기대 시간 이상이면 초록색, 미만이면 빨간색입니다.",
      ],
    },
    {
      title: "기대 대비 초과/미달 누적 시간",
      formulas: [
        "누적 기대 시간 = 기준 시간 × 결과가 있는 근무일 수 ÷ 근무일 수",
        "초과/미달 = 누적 시간 − 누적 기대 시간",
      ],
      notes: ["누적 기대 시간은 1분 미만을 올립니다."],
    },
    {
      title: "월 계산법 여유/부족 시간",
      formulas: ["여유/부족 = 평일 수 × 8시간 − 최초 기준 시간"],
      notes: [],
    },
    {
      title: "연장 시간",
      formulas: [
        "연장 시간 = 실근로 시간 − 최초 기준 시간",
        "연장 한도 시간 = 월 전체 일 수 ÷ 7일 × 12시간",
      ],
      notes: [
        "연차·반차·반반차 시간은 연장 시간에 넣지 않습니다.",
        "연장 한도 시간은 1시간 미만을 버립니다.",
      ],
    },
    ...(policy.mandatoryHours
      ? [
          {
            title: "의무근로시간",
            formulas: [
              `출근: ${policy.mandatoryHours.startFrom}~${policy.mandatoryHours.startTo}`,
              `퇴근: ${policy.mandatoryHours.endFrom}~`,
            ],
            notes: [
              `반차·반반차를 쓴 날은 부재 시간과 출퇴근을 합쳐 ${policy.mandatoryHours.startTo}~${policy.mandatoryHours.endFrom}을 모두 채우면 됩니다. (점심시간 제외)`,
              "부재 시간을 입력하기 전에는 채웠는지 확인하지 않습니다.",
              "벗어나면 빨간 점으로 알려주며, 시간 계산은 바뀌지 않습니다.",
            ],
          },
        ]
      : []),
    {
      title: "주말근무 · 휴일근무",
      formulas: [
        ...(policy.showWarnings ? ["휴게시간 부족 경고만 적용"] : []),
        "주말근무 = 실근로",
        "휴일근무 = 기준 시간에서 8시간 제외 + 실근로",
      ],
      notes: [],
    },
    policy.showWarnings
      ? {
          title: "빨간 점 (규칙 확인 필요)",
          formulas: [],
          messages: { color: "red", items: getRedMessages(policy) },
          notes: [
            "표시만 하며 시간 계산은 바뀌지 않습니다.",
            "여러 개에 해당하면 메시지가 모두 나옵니다.",
          ],
        }
      : {
          title: "빨간 점 (규칙 확인 필요)",
          formulas: ["휴게 부족: 근무 4시간마다 30분"],
          notes: [
            "근무 시간은 휴게시간을 뺀 시간입니다.",
            "메시지 없이 점만 표시하며, 시간 계산은 바뀌지 않습니다.",
          ],
        },
    ...(policy.leaveTimeRequired
      ? [
          {
            title: "노란 점 (부재 시간 확인 필요)",
            formulas: [],
            messages: { color: "amber" as const, items: getAmberMessages() },
            notes: ["반차·반반차를 쓴 날에만 나옵니다."],
          },
        ]
      : []),
    {
      title: policy.leaveTimeRequired
        ? "파란 점 (기본값에서 변경)"
        : "파란 점 (휴게시간 변경)",
      formulas: [
        "휴게시간이 기본값(12:00~13:00)과 다름",
        ...(policy.leaveTimeRequired ? ["부재 시간을 입력함"] : []),
      ],
      notes: [
        policy.leaveTimeRequired
          ? "잘못된 것이 아니라 ▼ 안의 내용을 바꾼 날이라는 표시이며, 메시지는 나오지 않습니다."
          : "잘못된 것이 아니라 휴게시간을 바꾼 날이라는 표시이며, 메시지는 나오지 않습니다.",
        policy.leaveTimeRequired
          ? "점은 빨간 점, 노란 점, 파란 점 순으로 하나만 표시합니다. 빨간 점과 노란 점에 모두 해당하면 메시지는 둘 다 나옵니다."
          : "빨간 점에도 해당하면 빨간 점만 표시합니다.",
      ],
    },
  ];
}
