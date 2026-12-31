export default function BaseModal({
  title,
  onClose,
  header,
  contentKey,
  children,
}: {
  title: string;
  onClose: () => void;
  header?: React.ReactNode;
  contentKey?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-modal
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
    >
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl flex flex-col max-h-[80vh] sm:max-h-[70vh]">
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <p className="text-sm font-bold text-gray-700">{title}</p>
          <button
            onClick={onClose}
            className="text-gray-300 hover:text-gray-500 text-lg leading-none"
          >
            ✕
          </button>
        </div>
        {header}
        {/* contentKey가 바뀌면 스크롤 위치를 맨 위로 초기화 */}
        <div
          key={contentKey}
          className="overflow-y-auto overscroll-contain px-5 pb-6 flex flex-col gap-3"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
