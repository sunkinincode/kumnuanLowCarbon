import { CheckCircle2, ExternalLink, Link2 } from "lucide-react";
import { useMemo, useState } from "react";
import { buildSciPsuJson } from "../lib/generator";
import type { ChecklistStatus, WizardState } from "../types/wizard";

interface ChecklistStepProps {
  state: WizardState;
  setState: React.Dispatch<React.SetStateAction<WizardState>>;
}

type ChecklistFilter = "all" | "done" | "missing_evidence";

const STATUS_OPTIONS: ChecklistStatus[] = ["ทำแล้ว", "ยังไม่ได้ทำ", "ไม่เกี่ยวข้อง"];

export function ChecklistStep({ state, setState }: ChecklistStepProps) {
  const [sharedEvidenceUrl, setSharedEvidenceUrl] = useState("");
  const [filter, setFilter] = useState<ChecklistFilter>("all");

  const exported = useMemo(() => buildSciPsuJson(state), [state]);
  const checklist = exported.event.checklist;

  const doneCount = checklist.filter((c) => c.status === "ทำแล้ว").length;
  const attachedCount = checklist.filter(
    (c) => c.status === "ทำแล้ว" && c.evidence.trim().length > 0
  ).length;
  const missingEvidenceCount = doneCount - attachedCount;

  const filteredItems = useMemo(() => {
    if (filter === "done") {
      return checklist.filter((c) => c.status === "ทำแล้ว");
    }
    if (filter === "missing_evidence") {
      return checklist.filter(
        (c) => c.status === "ทำแล้ว" && c.evidence.trim().length === 0
      );
    }
    return checklist;
  }, [checklist, filter]);

  const setChecklistStatus = (id: number, status: ChecklistStatus) => {
    setState((prev) => ({
      ...prev,
      checklistOverrides: { ...prev.checklistOverrides, [id]: status },
    }));
  };

  const setChecklistEvidence = (id: number, value: string) => {
    setState((prev) => ({
      ...prev,
      checklistEvidence: { ...(prev.checklistEvidence ?? {}), [id]: value },
    }));
  };

  const fillEmptyDoneEvidence = () => {
    const url = sharedEvidenceUrl.trim();
    if (!url) return;
    setState((prev) => {
      const next = { ...(prev.checklistEvidence ?? {}) };
      for (const item of checklist) {
        if (item.status === "ทำแล้ว" && !(next[item.id] ?? "").trim()) {
          next[item.id] = url;
        }
      }
      return { ...prev, checklistEvidence: next };
    });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#D1E7DC] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#0F2922]">
              เช็กลิสต์การจัดงานยั่งยืน (25 ข้อ) และลิงก์หลักฐาน
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              ระบบติ๊กสถานะเริ่มต้นให้จากคำตอบของคุณแล้ว สามารถกดปรับสถานะและวางลิงก์โพสต์หรือ Google Drive รูปวันงานได้
            </p>
          </div>
          <span className="rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#047857]">
            แนบหลักฐานแล้ว {attachedCount} / {doneCount} ข้อที่ทำแล้ว
          </span>
        </div>

        {/* Bulk shared Drive link bar */}
        <div className="mt-4 rounded-xl border border-[#D1E7DC] bg-[#F5FAF7] p-3.5">
          <label
            htmlFor="shared-drive-link"
            className="block text-xs font-semibold text-[#0F2922]"
          >
            เติมลิงก์โฟลเดอร์ Google Drive / หลักฐานรวมอัตโนมัติ (สำหรับข้อที่ "ทำแล้ว" ที่ยังว่าง)
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              id="shared-drive-link"
              type="url"
              value={sharedEvidenceUrl}
              placeholder="https://drive.google.com/drive/folders/..."
              onChange={(e) => setSharedEvidenceUrl(e.target.value)}
              className="min-h-[40px] flex-1 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-sm focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
            />
            <button
              type="button"
              onClick={fillEmptyDoneEvidence}
              disabled={!sharedEvidenceUrl.trim() || doneCount === 0}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#047857] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#065F46] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Link2 className="h-3.5 w-3.5" />
              เติมให้ข้อที่ "ทำแล้ว" ที่ยังว่าง
            </button>
          </div>
        </div>

        {/* Quick filter pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
              filter === "all"
                ? "border-[#047857] bg-[#047857] text-white"
                : "border-[#D1E7DC] bg-white text-[#475569] hover:border-[#047857]"
            }`}
          >
            ทั้งหมด (25)
          </button>
          <button
            type="button"
            onClick={() => setFilter("done")}
            className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
              filter === "done"
                ? "border-[#047857] bg-[#047857] text-white"
                : "border-[#D1E7DC] bg-white text-[#475569] hover:border-[#047857]"
            }`}
          >
            เฉพาะที่ทำแล้ว ({doneCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("missing_evidence")}
            className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
              filter === "missing_evidence"
                ? "border-amber-600 bg-amber-600 text-white"
                : "border-[#D1E7DC] bg-white text-[#475569] hover:border-amber-600"
            }`}
          >
            ยังไม่แนบหลักฐาน ({missingEvidenceCount})
          </button>
        </div>

        {/* Items list */}
        <div className="mt-4 divide-y divide-[#E2EFE8]">
          {filteredItems.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm font-medium text-[#047857]">
              <CheckCircle2 className="h-5 w-5" />
              แนบหลักฐานครบทุกข้อที่ทำแล้วเรียบร้อย!
            </div>
          ) : (
            filteredItems.map((item) => {
              const evVal = state.checklistEvidence?.[item.id] ?? "";
              const urlMatch = evVal.match(/https?:\/\/\S+/i);
              const showEvidenceInput =
                item.status === "ทำแล้ว" || evVal.trim().length > 0;

              return (
                <div key={item.id} className="py-3.5">
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1 pr-2">
                      <div className="text-sm font-medium text-[#0F2922]">
                        <span className="mr-1.5 font-mono text-xs text-[#64748B]">
                          {item.id}.
                        </span>
                        {item.label}
                      </div>
                      {item.note ? (
                        <div className="mt-0.5 text-xs text-[#64748B]">
                          {item.note}
                        </div>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      {STATUS_OPTIONS.map((opt) => {
                        const active = item.status === opt;
                        let activeClass =
                          "border-[#047857] bg-[#ECFDF5] text-[#047857] font-semibold";
                        if (active && opt === "ยังไม่ได้ทำ") {
                          activeClass =
                            "border-amber-500 bg-amber-50 text-amber-800 font-semibold";
                        } else if (active && opt === "ไม่เกี่ยวข้อง") {
                          activeClass =
                            "border-slate-400 bg-slate-100 text-slate-700 font-semibold";
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setChecklistStatus(item.id, opt)}
                            className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs transition ${
                              active
                                ? activeClass
                                : "border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1]"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {showEvidenceInput ? (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-0 sm:pl-5">
                      <input
                        type="text"
                        aria-label={`ลิงก์หลักฐานข้อ ${item.id}`}
                        value={evVal}
                        placeholder="วางลิงก์โพสต์ Facebook/IG หรือลิงก์ Google Drive รูปภาพหลักฐาน..."
                        onChange={(e) =>
                          setChecklistEvidence(item.id, e.target.value)
                        }
                        className="min-h-[38px] min-w-[200px] flex-1 rounded-lg border border-[#CBD5E1] bg-[#F9FCFA] px-3 py-1.5 text-xs text-[#0F2922] focus:border-[#047857] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
                      />
                      {urlMatch ? (
                        <a
                          href={urlMatch[0]}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg border border-[#D1E7DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#047857] hover:bg-[#ECFDF5]"
                        >
                          เปิดลิงก์
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
