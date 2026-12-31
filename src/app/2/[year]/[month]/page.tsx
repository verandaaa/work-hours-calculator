import { redirect } from "next/navigation";
import WorkHoursTracker from "@/domains/2/components/work-hours-tracker";
import { getMonthPath } from "@/domains/2/utils/util";

// 처음 접속한 달부터 정적으로 생성해 두고 재사용
export function generateStaticParams() {
  return [];
}

export default function Page({
  params,
}: {
  params: { year: string; month: string };
}) {
  const isValid =
    /^[1-9]\d{3}$/.test(params.year) && /^(0?[1-9]|1[0-2])$/.test(params.month);
  if (!isValid) redirect("/2");

  const year = Number(params.year);
  const month = Number(params.month) - 1;
  // /2/2027/01 -> /2/2027/1
  if (params.month !== String(month + 1)) redirect(getMonthPath(year, month));

  // 특정 월부터 화면 자체가 크게 달라지면 여기서 다른 컴포넌트를 선택
  return (
    <WorkHoursTracker key={`${year}-${month}`} year={year} month={month} />
  );
}
