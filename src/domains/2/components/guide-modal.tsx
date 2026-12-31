import { useState } from "react";
import BaseModal from "@/domains/2/components/base-modal";
import { Criterion, getCriteria } from "@/domains/2/constants/criteria";
import { getPolicy } from "@/domains/2/constants/policy";
import { getUsage } from "@/domains/2/constants/usage";

const NOTICES = [
  "근무 시간 계산을 돕기 위해 만든 비공식 도구입니다.",
  "계산 기준은 취업규칙 등을 참고해 정리한 것으로, 공식 근태 계산과 다를 수 있습니다.",
  "계산 결과와 점 표시는 참고용으로 봐 주시고, 실제 근태는 네이버웍스에서 확인해 주세요.",
];

/** 두 탭 맨 위에 함께 나오는 주의사항 */
function Notice() {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
      <p className="text-xs font-bold text-amber-600 mb-1">⚠️ 주의사항</p>
      <ul className="flex flex-col gap-0.5">
        {NOTICES.map((n) => (
          <li
            key={n}
            className="text-xs text-amber-700 leading-relaxed break-keep flex gap-1.5"
          >
            <span className="text-amber-400">•</span>
            {n}
          </li>
        ))}
      </ul>
    </div>
  );
}

function UsageContent({ year, month }: { year: number; month: number }) {
  return (
    <>
      <p className="text-xs text-gray-500">
        근무시간계산기에서 {year}년 {month + 1}월에 적용하는 사용법입니다.
      </p>
      {getUsage(getPolicy(year, month)).map((item) => (
        <div key={item.title} className="bg-gray-50 rounded-xl px-4 py-3">
          <p className="text-sm font-semibold text-gray-700 mb-0.5">
            {item.title}
          </p>
          <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
        </div>
      ))}
    </>
  );
}

const MESSAGE_STYLES = {
  red: { text: "text-red-500", dot: "bg-red-400" },
  amber: { text: "text-amber-600", dot: "bg-amber-400" },
};

function CriterionMessages({
  color,
  items,
}: NonNullable<Criterion["messages"]>) {
  const style = MESSAGE_STYLES[color];
  return (
    <ul className="flex flex-col gap-2">
      {items.map((m) => (
        <li
          key={m.text}
          className="bg-white border border-gray-200 rounded-lg px-3 py-2"
        >
          <p
            className={`flex items-center gap-1.5 text-xs font-medium ${style.text}`}
          >
            <span
              className={`w-1.5 h-1.5 shrink-0 rounded-full ${style.dot}`}
            />
            {m.text}
          </p>
          <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-xs leading-relaxed break-keep">
            <dt className="text-gray-400">조건</dt>
            <dd className="text-gray-600">{m.when}</dd>
            <dt className="text-gray-400">예시</dt>
            <dd className="text-gray-600">{m.example}</dd>
            <dt className="text-gray-400">이유</dt>
            <dd className="text-gray-600">{m.reason}</dd>
          </dl>
        </li>
      ))}
    </ul>
  );
}

function CriteriaContent({ year, month }: { year: number; month: number }) {
  return (
    <>
      <p className="text-xs text-gray-500">
        근무시간계산기에서 {year}년 {month + 1}월에 적용하는 계산 기준입니다.
      </p>
      {getCriteria(getPolicy(year, month)).map((item) => (
        <div key={item.title} className="bg-gray-50 rounded-xl px-4 py-3">
          <p className="text-sm font-semibold text-gray-700 mb-1.5">
            {item.title}
          </p>
          {item.formulas.length > 0 && (
            <div className="bg-blue-50 rounded-lg px-3 py-2 flex flex-col gap-1">
              {item.formulas.map((f) => (
                <p
                  key={f}
                  className="text-xs font-medium text-blue-700 leading-relaxed break-keep"
                >
                  {f}
                </p>
              ))}
            </div>
          )}
          {item.messages && <CriterionMessages {...item.messages} />}
          {item.notes.length > 0 && (
            <ul className="flex flex-col gap-0.5 mt-2">
              {item.notes.map((n) =>
                typeof n === "string" ? (
                  <li
                    key={n}
                    className="text-xs text-gray-500 leading-relaxed break-keep flex gap-1.5"
                  >
                    <span className="text-gray-300">•</span>
                    {n}
                  </li>
                ) : (
                  <li
                    key={n.highlight}
                    className="my-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 leading-relaxed break-keep"
                  >
                    {n.highlight}
                  </li>
                )
              )}
            </ul>
          )}
        </div>
      ))}
    </>
  );
}

const GUIDE_TABS = [
  { value: "usage", label: "사용법" },
  { value: "criteria", label: "계산 기준" },
] as const;

/** 이용 안내 (사용법 / 계산 기준). month는 0부터 시작 (0 = 1월) */
export default function GuideModal({
  year,
  month,
  onClose,
}: {
  year: number;
  month: number;
  onClose: () => void;
}) {
  const [tab, setTab] =
    useState<(typeof GUIDE_TABS)[number]["value"]>("usage");
  return (
    <BaseModal
      title="📋 이용 안내"
      onClose={onClose}
      contentKey={tab}
      header={
        <div className="mx-5 mb-3 p-1 bg-gray-100 rounded-xl grid grid-cols-2 gap-1 flex-shrink-0">
          {GUIDE_TABS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setTab(value)}
              aria-pressed={tab === value}
              className={`text-xs font-semibold rounded-lg py-2 transition-colors ${
                tab === value
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      <Notice />
      {tab === "usage" ? (
        <UsageContent year={year} month={month} />
      ) : (
        <CriteriaContent year={year} month={month} />
      )}
    </BaseModal>
  );
}
