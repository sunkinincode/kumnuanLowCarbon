import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  HelpCircle,
  Info,
} from "lucide-react";
import { useMemo, useState } from "react";
import { buildSciPsuJson, getPendingEfRows } from "../lib/generator";
import type { WizardState } from "../types/wizard";

interface ReviewStepProps {
  state: WizardState;
  onEditChecklist: () => void;
}

const SCIPSU_APP_URL =
  "https://script.google.com/macros/s/AKfycbzZsFfcAhyxv3csm1d1_w_62KLPBb8sEl-avs6XcRVtn76-69sgVyBdXNI5g5NyxVLFrA/exec";

export function ReviewStep({ state, onEditChecklist }: ReviewStepProps) {
  const [downloaded, setDownloaded] = useState(false);
  const [showFormulaHelp, setShowFormulaHelp] = useState(false);

  const exported = useMemo(() => buildSciPsuJson(state), [state]);
  const pendingEf = useMemo(() => getPendingEfRows(exported), [exported]);

  const activeRows = useMemo(
    () =>
      exported.event.low
        .map((low, idx) => ({ low, bau: exported.event.bau[idx] }))
        .filter((pair) => pair.low.base > 0 || pair.bau.base > 0),
    [exported]
  );

  const doneCount = exported.event.checklist.filter((c) => c.status === "ทำแล้ว").length;
  const attachedCount = exported.event.checklist.filter(
    (c) => c.status === "ทำแล้ว" && c.evidence.trim().length > 0
  ).length;
  const missingEvidenceCount = doneCount - attachedCount;

  const safeSlug = (exported.event.info.name || "SciPSU_Event")
    .replace(/[\\/:*?"<>|\s]+/g, "_")
    .slice(0, 40);
  const filename = `SciPSU_LowCarbon_${safeSlug}.json`;

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(exported, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDownloaded(true);
  };

  return (
    <div className="space-y-6">
      {/* Top summary & Download CTA */}
      <div className="rounded-2xl border border-[#A7F3D0] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#047857]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              พร้อมส่งออก (SciPSU-LCE-2)
            </span>
            <h2 className="mt-2 text-xl font-bold text-[#0F2922]">
              {exported.event.info.name}
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              {exported.event.info.people.toLocaleString()} คน ·{" "}
              {exported.event.info.personDays.toLocaleString()} คน-วัน ·{" "}
              {exported.event.info.phase} · Checklist ทำแล้ว {doneCount}/25 ข้อ
              (แนบหลักฐาน {attachedCount}/{doneCount})
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#047857] px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
          >
            <Download className="h-5 w-5" />
            ดาวน์โหลดไฟล์ JSON พร้อม Import
          </button>
          <a
            href={SCIPSU_APP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#D1E7DC] bg-[#F5FAF7] px-4 py-3 text-sm font-semibold text-[#047857] transition hover:border-[#047857] hover:bg-[#ECFDF5]"
          >
            เปิดเว็บ SciPSU | Low Carbon Event
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        {downloaded ? (
          <div className="mt-4 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-sm text-[#065F46]">
            ดาวน์โหลดไฟล์ <span className="font-mono font-medium">{filename}</span> เรียบร้อยแล้ว!
            เปิดเว็บ SciPSU แล้วกด <strong>Import JSON</strong> เพื่อนำข้อมูลนี้เข้าได้ทันที
          </div>
        ) : null}
      </div>

      {/* Gentle reminder if some "done" checklist items lack evidence links */}
      {missingEvidenceCount > 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#D1E7DC] bg-[#F5FAF7] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-sm text-[#0F2922]">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#047857]" />
            <span>
              ยังมี <strong>{missingEvidenceCount} ข้อ</strong> ในเช็กลิสต์ที่ "ทำแล้ว" แต่ยังไม่ได้แนบลิงก์หลักฐาน
              — คุณยังดาวน์โหลดได้ทันที หรือกลับไปเพิ่มลิงก์ก่อนก็ได้ครับ
            </span>
          </div>
          <button
            type="button"
            onClick={onEditChecklist}
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-xl border border-[#047857] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#047857] hover:bg-[#ECFDF5]"
          >
            กลับไปแนบหลักฐาน (ขั้นที่ 8)
          </button>
        </div>
      ) : null}

      {/* Pending EF Alert */}
      {pendingEf.length > 0 ? (
        <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5 text-[#92400E]">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold">
                หลัง Import เข้าเว็บ SciPSU ให้คลิกเลือกค่าอ้างอิง (EF) เพิ่มอีก {pendingEf.length} ช่องนี้
              </h3>
              <p className="mt-1 text-sm text-[#78350F]">
                รายการด้านล่างเราใส่ตัวเลขให้ครบแล้ว แต่เว็บ SciPSU กำหนดให้เลือกชนิดย่อยจาก Dropdown เอง:
              </p>
              <ul className="mt-2.5 space-y-1.5 text-sm">
                {pendingEf.map((row) => (
                  <li key={row.id} className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 font-mono text-xs font-semibold">
                      {row.id}
                    </span>
                    <span className="font-semibold">{row.name}</span>
                    <span className="text-xs text-[#B45309]">
                      (Low: {row.lowBase} / BAU: {row.bauBase})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {/* BAU vs Low Carbon Comparison */}
      <div className="rounded-2xl border border-[#D1E7DC] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-[#0F2922]">
              สรุปเทียบ BAU vs Low Carbon ({activeRows.length} รายการที่มีค่า)
            </h3>
            <p className="text-xs text-[#64748B]">
              รายการที่ไม่ได้ใช้ (0) ระบบใส่เหตุผลในช่อง zeroReason ให้ครบทั้ง 46 แถวแล้ว
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowFormulaHelp((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1E7DC] px-3 py-1.5 text-xs font-medium text-[#047857] hover:bg-[#ECFDF5]"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            สูตร E × F ÷ G คืออะไร?
          </button>
        </div>

        {showFormulaHelp ? (
          <div className="mt-3 rounded-xl border border-[#D1E7DC] bg-[#F5FAF7] p-3.5 text-xs leading-relaxed text-[#475569]">
            เว็บ SciPSU คำนวณปริมาณกิจกรรมจาก <strong>(E × F ÷ G) × EF</strong> โดย{" "}
            <span className="font-mono font-semibold text-[#0F2922]">E</span> = ค่าตั้งต้น (เช่น คน, กม., kWh),{" "}
            <span className="font-mono font-semibold text-[#0F2922]">F</span> = ตัวคูณ (เช่น จำนวนคัน, กรัม/ชิ้น), และ{" "}
            <span className="font-mono font-semibold text-[#0F2922]">G</span> = ตัวหารแปลงหน่วย (เช่น 1000 หรือ km/ลิตร)
          </div>
        ) : null}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2EFE8] text-xs font-semibold uppercase text-[#64748B]">
                <th className="py-2.5 pr-3">กิจกรรม</th>
                <th className="py-2.5 px-3 text-right">BAU (ปกติ)</th>
                <th className="py-2.5 pl-3 text-right">Low Carbon (จัดจริง)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {activeRows.map(({ low, bau }) => {
                const bauQty = (bau.base * bau.multiplier) / bau.divisor;
                const lowQty = (low.base * low.multiplier) / low.divisor;
                const fmt = (n: number) =>
                  Number.isInteger(n) ? n.toLocaleString() : n.toFixed(2);
                return (
                  <tr key={low.id} className="align-top">
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-[#0F2922]">{low.name}</div>
                      <div className="text-xs text-[#64748B]">{low.category}</div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-xs text-[#475569]">
                      <div>{fmt(bauQty)}</div>
                      {bau.multiplier !== 1 || bau.divisor !== 1 ? (
                        <div className="text-[11px] text-[#94A3B8]">
                          ({bau.base}×{bau.multiplier}÷{bau.divisor})
                        </div>
                      ) : null}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono text-xs font-semibold text-[#047857]">
                      <div>{fmt(lowQty)}</div>
                      {low.multiplier !== 1 || low.divisor !== 1 ? (
                        <div className="text-[11px] font-normal text-[#64748B]">
                          ({low.base}×{low.multiplier}÷{low.divisor})
                        </div>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
