import { ArrowLeft, ArrowRight, Leaf, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { ChecklistStep } from "./components/ChecklistStep";
import { ReviewStep } from "./components/ReviewStep";
import {
  Step0Welcome,
  Step1Info,
  Step2Measures,
  Step3Food,
  Step4Energy,
  Step5Travel,
  Step6Materials,
} from "./components/WizardSteps";
import { createDefaultState } from "./lib/generator";
import type { WizardState } from "./types/wizard";

const STORAGE_KEY = "scipsu_lce_wizard_v1";

const STEP_LABELS = [
  "เริ่มต้น",
  "ข้อมูลทั่วไป",
  "มาตรการลดคาร์บอน",
  "อาหารและภาชนะ",
  "พลังงานไฟฟ้า",
  "การเดินทางและที่พัก",
  "กระดาษและขยะ",
  "เช็กลิสต์ 25 ข้อ",
  "สรุปและดาวน์โหลด",
];

function loadInitialState(): WizardState {
  const fallback = createDefaultState("outdoor_event");
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WizardState>;
      const info = {
        ...fallback.info,
        ...(parsed.info ?? {}),
      };
      if (!info.scheduleMode) {
        info.scheduleMode = "continuous";
      }
      if (!Array.isArray(info.customDays) || info.customDays.length === 0) {
        info.customDays = [{ date: info.start, people: info.people || 100 }];
      }
      const rawEnergy = (parsed.energy ?? {}) as Partial<WizardState["energy"]> & {
        powerPreset?: WizardState["energy"]["powerPresets"][number];
      };
      const energy = {
        ...fallback.energy,
        ...rawEnergy,
        powerPresets: Array.isArray(rawEnergy.powerPresets)
          ? rawEnergy.powerPresets
          : rawEnergy.powerPreset
          ? [rawEnergy.powerPreset]
          : fallback.energy.powerPresets,
        powerPresetHours: rawEnergy.powerPresetHours ?? {},
      };
      const rawFood = (parsed.food ?? {}) as Partial<WizardState["food"]> & {
        tablewarePreset?: string;
      };
      let tablewareOptions = rawFood.tablewareOptions;
      if (!Array.isArray(tablewareOptions)) {
        if (rawFood.tablewarePreset === "reusable_full") {
          tablewareOptions = ["reusable"];
        } else if (rawFood.tablewarePreset === "disposable_all") {
          tablewareOptions = ["pet_bottles", "plastic_trays", "plastic_cups"];
        } else {
          tablewareOptions = ["reusable", "pet_bottles", "plastic_trays", "plastic_cups"];
        }
      }
      const food = {
        ...fallback.food,
        ...rawFood,
        tablewareOptions,
        vendorSalesCount: rawFood.vendorSalesCount ?? null,
      };
      return {
        ...fallback,
        ...parsed,
        checklistEvidence: parsed.checklistEvidence ?? {},
        info,
        food,
        energy,
      };
    }
  } catch {
    // ignore storage parse failure
  }
  return fallback;
}

export default function App() {
  const [step, setStep] = useState(0);
  const [state, setState] = useState<WizardState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const goTo = (next: number) => {
    setStep(Math.max(0, Math.min(STEP_LABELS.length - 1, next)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReset = () => {
    if (window.confirm("ต้องการล้างข้อมูลทั้งหมดและเริ่มกรอกใหม่ใช่หรือไม่?")) {
      const fresh = createDefaultState("outdoor_event");
      setState(fresh);
      localStorage.removeItem(STORAGE_KEY);
      goTo(0);
    }
  };

  const progressPct = Math.round(((step + 1) / STEP_LABELS.length) * 100);

  return (
    <div className="min-h-screen bg-[#F5FAF7] pb-24 text-[#0F2922]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-20 border-b border-[#D1E7DC] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#047857] text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold leading-tight text-[#0F2922]">
                SciPSU Low Carbon Wizard
              </div>
              <div className="text-xs text-[#64748B]">
                ขั้นตอนที่ {step + 1} / {STEP_LABELS.length}: {STEP_LABELS[step]}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-medium text-[#047857] sm:inline-block">
              บันทึกอัตโนมัติ
            </span>
            <button
              type="button"
              onClick={handleReset}
              title="เริ่มกรอกใหม่"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569] transition hover:border-[#CBD5E1] hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              เริ่มใหม่
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1 w-full bg-[#E2EFE8]">
          <div
            className="h-full bg-[#047857] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-3xl px-4 pt-6">
        {/* Quick Step Pills on Desktop */}
        <nav aria-label="ขั้นตอน" className="mb-5 hidden flex-wrap gap-1.5 sm:flex">
          {STEP_LABELS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => goTo(idx)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                idx === step
                  ? "bg-[#047857] text-white"
                  : idx < step
                  ? "bg-[#D1FAE5] text-[#065F46] hover:bg-[#A7F3D0]"
                  : "bg-white text-[#64748B] border border-[#D1E7DC] hover:border-[#047857]"
              }`}
            >
              {idx + 1}. {label}
            </button>
          ))}
        </nav>

        {step === 0 ? <Step0Welcome state={state} setState={setState} onNext={() => goTo(1)} /> : null}
        {step === 1 ? <Step1Info state={state} setState={setState} /> : null}
        {step === 2 ? <Step2Measures state={state} setState={setState} /> : null}
        {step === 3 ? <Step3Food state={state} setState={setState} /> : null}
        {step === 4 ? <Step4Energy state={state} setState={setState} /> : null}
        {step === 5 ? <Step5Travel state={state} setState={setState} /> : null}
        {step === 6 ? <Step6Materials state={state} setState={setState} /> : null}
        {step === 7 ? <ChecklistStep state={state} setState={setState} /> : null}
        {step === 8 ? (
          <ReviewStep state={state} onEditChecklist={() => goTo(7)} />
        ) : null}
      </main>

      {/* Sticky Bottom Navigation */}
      <footer className="fixed bottom-0 left-0 right-0 z-20 border-t border-[#D1E7DC] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => goTo(step - 1)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-semibold text-[#0F2922] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            ย้อนกลับ
          </button>

          {step < STEP_LABELS.length - 1 ? (
            <button
              type="button"
              onClick={() => goTo(step + 1)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#047857] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
            >
              {step === 6
                ? "ไปตรวจเช็กลิสต์ 25 ข้อ"
                : step === STEP_LABELS.length - 2
                ? "ดูสรุปและส่งออก JSON"
                : "ถัดไป"}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => goTo(0)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#047857] bg-[#ECFDF5] px-4 py-2 text-sm font-semibold text-[#047857] transition hover:bg-[#D1FAE5]"
            >
              กลับไปแก้ไขตั้งแต่ต้น
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
