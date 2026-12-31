"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import WorkHoursSkeleton from "@/domains/2/components/work-hours-skeleton";
import { getMonthPath } from "@/domains/2/utils/util";

// 이번 달로 이동. 서버 시간대(UTC)와 달라질 수 있어 브라우저 시간으로 판단
export default function Page() {
  const router = useRouter();

  useEffect(() => {
    const today = new Date();
    router.replace(getMonthPath(today.getFullYear(), today.getMonth()));
  }, [router]);

  return <WorkHoursSkeleton />;
}
