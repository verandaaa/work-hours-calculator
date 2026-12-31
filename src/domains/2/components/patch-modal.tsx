import { useState } from "react";
import BaseModal from "@/domains/2/components/base-modal";
import {
  GUIDE_CONTENT,
  LATEST_PATCH_DATE,
  Patch,
} from "@/domains/2/constants/guide";
import { PATCH_SEEN_KEY } from "@/domains/2/utils/storage";

function ChangeList({ changes }: { changes: string[] }) {
  return (
    <ul className="flex flex-col gap-0.5">
      {changes.map((c, i) => (
        <li key={i} className="text-xs text-gray-500 flex gap-1.5">
          <span className="text-gray-300">•</span>
          {c}
        </li>
      ))}
    </ul>
  );
}

/** 버전 하나의 업데이트 내용 */
function PatchCard({ patch }: { patch: Patch }) {
  return (
    <div className="bg-gray-50 rounded-xl px-4 py-3">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
          {patch.version}
        </span>
        <span className="text-xs text-gray-400">{patch.date}</span>
      </div>
      {patch.description && (
        <p className="text-xs text-gray-500">{patch.description}</p>
      )}
      {patch.changes && <ChangeList changes={patch.changes} />}
      {patch.groups?.map((g) => (
        <div key={g.title} className="mt-2.5">
          <p className="text-xs font-semibold text-gray-600 mb-1">{g.title}</p>
          <ChangeList changes={g.changes} />
        </div>
      ))}
    </div>
  );
}

/** 처음 접속했을 때 최신 업데이트를 알리는 팝업 */
export function NewPatchModal({ onClose }: { onClose: () => void }) {
  const [doNotShow, setDoNotShow] = useState(false);
  const handleClose = () => {
    if (doNotShow) {
      try {
        localStorage.setItem(PATCH_SEEN_KEY, LATEST_PATCH_DATE);
      } catch {}
    }
    onClose();
  };
  return (
    <div
      data-modal
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
    >
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div className="relative w-full max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl flex flex-col">
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <p className="text-sm font-bold text-gray-700">
            🔧 새 업데이트가 있어요!
          </p>
          <button
            onClick={handleClose}
            className="text-gray-300 hover:text-gray-500 text-lg leading-none"
          >
            ✕
          </button>
        </div>
        <div className="px-5 pb-2 flex flex-col gap-3">
          <PatchCard patch={GUIDE_CONTENT.patches[0]} />
        </div>
        <div className="flex items-center justify-between px-5 py-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={doNotShow}
              onChange={(e) => setDoNotShow(e.target.checked)}
              className="accent-blue-600"
            />
            <span className="text-xs text-gray-400">다시 표시하지 않음</span>
          </label>
          <button
            onClick={handleClose}
            className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-1.5 rounded-full transition-colors"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}

/** 전체 업데이트 내역 */
export function PatchModal({ onClose }: { onClose: () => void }) {
  return (
    <BaseModal title="🚀 업데이트" onClose={onClose}>
      {GUIDE_CONTENT.patches.map((p) => (
        <PatchCard key={p.version} patch={p} />
      ))}
    </BaseModal>
  );
}
