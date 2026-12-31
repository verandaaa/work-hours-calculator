export default function ImportConfirmModal({
  monthCount,
  onConfirm,
  onClose,
}: {
  monthCount: number;
  onConfirm: () => void;
  onClose: () => void;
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
      <div className="relative w-full max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl flex flex-col">
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <p className="text-sm font-bold text-gray-700">데이터 가져오기</p>
          <button
            onClick={onClose}
            className="text-gray-300 hover:text-gray-500 text-lg leading-none"
          >
            ✕
          </button>
        </div>
        <div className="px-5 pb-2">
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <p className="text-xs font-bold text-red-600 mb-1">
              ⚠️ 전체 덮어쓰기
            </p>
            <p className="text-xs text-red-700 leading-relaxed">
              기존에 저장된 모든 데이터가 삭제되고 가져온 데이터로 교체됩니다.
            </p>
          </div>
        </div>
        <div className="flex gap-3 px-5 py-4">
          <button
            onClick={onClose}
            className="flex-1 text-sm font-medium text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-xl py-2.5 transition-colors"
          >
            취소
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-xl py-2.5 transition-colors"
          >
            덮어쓰기
          </button>
        </div>
      </div>
    </div>
  );
}
