import { useEffect, useRef, useState } from "react";
import GuideModal from "@/domains/2/components/guide-modal";
import ImportConfirmModal from "@/domains/2/components/import-confirm-modal";
import { NewPatchModal, PatchModal } from "@/domains/2/components/patch-modal";
import { LATEST_PATCH_DATE } from "@/domains/2/constants/guide";
import {
  exportAllData,
  PATCH_SEEN_KEY,
  replaceAllData,
} from "@/domains/2/utils/storage";

// 달을 이동할 때마다 컴포넌트가 새로 마운트되므로, 업데이트 팝업은 접속당 한 번만 표시
let isNewPatchChecked = false;

/** 맨 아래 메뉴 버튼과 여기서 여는 팝업 */
export default function BottomMenu({
  year,
  month,
  onImported,
}: {
  year: number;
  month: number;
  onImported: () => void;
}) {
  const [showInfo, setShowInfo] = useState<"guide" | "patch" | null>(null);
  const [showNewPatch, setShowNewPatch] = useState(false);
  const [importPayload, setImportPayload] = useState<Record<
    string,
    unknown
  > | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        if (parsed.version === 1 && parsed.data) {
          setImportPayload(parsed.data);
        } else {
          alert("올바르지 않은 파일입니다.");
        }
      } catch {
        alert("올바르지 않은 파일입니다.");
      }
    };
    reader.readAsText(file);
  };

  const handleImportConfirm = () => {
    if (!importPayload) return;
    replaceAllData(importPayload);
    setImportPayload(null);
    onImported();
  };

  useEffect(() => {
    if (isNewPatchChecked) return;
    isNewPatchChecked = true;
    try {
      const seen = localStorage.getItem(PATCH_SEEN_KEY);
      if (!seen || seen < LATEST_PATCH_DATE) setShowNewPatch(true);
    } catch {}
  }, []);

  return (
    <>
      <div className="bg-white rounded-2xl px-6 py-4 shadow-sm grid grid-cols-2 gap-3 mt-4">
        {[
          { label: "📋 이용 안내", onClick: () => setShowInfo("guide") },
          { label: "🚀 업데이트", onClick: () => setShowInfo("patch") },
        ].map(({ label, onClick }) => (
          <button
            key={label}
            onClick={onClick}
            className="text-sm font-medium text-gray-500 hover:text-blue-600 bg-gray-100 hover:bg-blue-50 rounded-xl py-2.5 transition-colors"
          >
            {label}
          </button>
        ))}
        <button
          onClick={exportAllData}
          className="text-sm font-medium text-gray-500 hover:text-blue-600 bg-gray-100 hover:bg-blue-50 rounded-xl py-2.5 transition-colors"
        >
          📤 내보내기
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="text-sm font-medium text-gray-500 hover:text-blue-600 bg-gray-100 hover:bg-blue-50 rounded-xl py-2.5 transition-colors"
        >
          📥 가져오기
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={handleImportFile}
        />
      </div>
      {showNewPatch && (
        <NewPatchModal onClose={() => setShowNewPatch(false)} />
      )}
      {showInfo === "guide" && (
        <GuideModal
          year={year}
          month={month}
          onClose={() => setShowInfo(null)}
        />
      )}
      {showInfo === "patch" && (
        <PatchModal onClose={() => setShowInfo(null)} />
      )}
      {importPayload && (
        <ImportConfirmModal
          monthCount={Object.keys(importPayload).length}
          onConfirm={handleImportConfirm}
          onClose={() => setImportPayload(null)}
        />
      )}
    </>
  );
}
