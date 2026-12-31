/** 저장된 기록을 읽기 전, 첫 접속 때 보여주는 화면 */
export default function WorkHoursSkeleton() {
  return (
    <div
      role="status"
      aria-label="불러오는 중"
      className="w-[358px] max-w-full min-h-screen bg-gray-100 px-[6px] py-2"
    >
      <div className="max-w-md mx-auto flex flex-col gap-4 animate-pulse">
        <div className="bg-blue-600 rounded-2xl px-7 py-6 shadow-lg h-[186px] flex flex-col items-center gap-3">
          <div className="h-6 w-32 rounded bg-white/30" />
          <div className="h-4 w-28 rounded bg-white/20" />
          <div className="h-2.5 w-full rounded-full bg-white/20 mt-2" />
          <div className="h-4 w-full rounded bg-white/20" />
          <div className="h-4 w-56 rounded bg-white/20" />
        </div>
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
          <div className="h-[41px] bg-gray-50 border-b border-gray-200" />
          {Array.from({ length: 28 }, (_, i) => (
            <div
              key={i}
              className="grid grid-cols-[44px_1fr_1fr_1fr_34px_48px] items-center px-2 h-[41px] border-b border-gray-200"
            >
              <div className="h-4 w-8 rounded bg-gray-200" />
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="h-[27px] w-16 rounded-md bg-gray-100 justify-self-center"
                />
              ))}
              <div className="h-3 w-3 rounded bg-gray-100 justify-self-center" />
              <div className="h-4 w-9 rounded bg-gray-100 justify-self-center" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
