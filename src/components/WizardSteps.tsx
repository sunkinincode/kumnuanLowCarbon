import {
  Building2,
  Bus,
  Car,
  CupSoda,
  FileText,
  Footprints,
  Hotel,
  Info,
  Lightbulb,
  Plus,
  Recycle,
  Sparkles,
  Store,
  Tent,
  Trash2,
  Trees,
  Upload,
  Utensils,
  Wifi,
  Wind,
  Zap,
} from "lucide-react";
import { useRef, useState } from "react";
import {
  BYENIOR_EXAMPLE_STATE,
  createDefaultState,
  parseImportedSciPsuJson,
  resolveDerivedValues,
  resolveSchedule,
} from "../lib/generator";
import type { EventType, WizardState } from "../types/wizard";
import { AdvancedPanel, CheckCard, NumberField, OptionCard } from "./StepCard";

interface StepProps {
  state: WizardState;
  setState: React.Dispatch<React.SetStateAction<WizardState>>;
  onNext: () => void;
}

export function Step0Welcome({ state, setState, onNext }: StepProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  const selectEventType = (type: EventType) => {
    const fresh = createDefaultState(type);
    setState((prev) => ({
      ...fresh,
      info: {
        ...fresh.info,
        name: prev.info.name,
        owner: prev.info.owner,
      },
      importedMeta: prev.importedMeta,
    }));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportSuccess(null);
    try {
      const text = await file.text();
      const imported = parseImportedSciPsuJson(text);
      setState(imported);
      setImportSuccess(
        `นำเข้าไฟล์ "${file.name}" สำเร็จ — กรอกข้อมูลเพิ่มเติมแล้วกด Export กลับเข้าเว็บ SciPSU ได้เลย`
      );
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "ไม่สามารถอ่านไฟล์ได้");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const loadExample = () => {
    setImportError(null);
    setState(BYENIOR_EXAMPLE_STATE);
    setImportSuccess("โหลดข้อมูลตัวอย่างงาน Byenior 2569 (500 คน) เรียบร้อยแล้ว");
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#D1E7DC] bg-white p-5 sm:p-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#047857]">
          <Sparkles className="h-3.5 w-3.5" />
          สำหรับผู้จัดงานคณะวิทยาศาสตร์ ม.อ.
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0F2922]">
          กรอกข้อมูล Low Carbon Event ง่าย ๆ ทีละข้อ
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          ไม่ต้องงงกับตาราง BAU / Low Carbon 92 แถว หรือสูตร E × F ÷ G — แค่ตอบคำถาม 7 ขั้นตอน
          ระบบจะคำนวณและสร้างไฟล์ <span className="font-mono font-medium text-[#047857]">JSON</span>{" "}
          ให้พร้อมนำไปอัปโหลดเข้าเว็บ SciPSU ทันที
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D1E7DC] bg-[#F5FAF7] px-4 py-2 text-sm font-medium text-[#0F2922] transition hover:border-[#047857] hover:bg-[#ECFDF5]"
          >
            <Upload className="h-4 w-4 text-[#047857]" />
            อัปโหลดไฟล์ JSON เดิมจาก SciPSU
          </button>
          <button
            type="button"
            onClick={loadExample}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D1E7DC] bg-white px-4 py-2 text-sm font-medium text-[#047857] transition hover:bg-[#ECFDF5]"
          >
            ลองโหลดตัวอย่าง Byenior 2569
          </button>
        </div>

        {importError ? (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {importError}
          </div>
        ) : null}
        {importSuccess ? (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-sm text-[#065F46]">
            <span>{importSuccess}</span>
            <button
              type="button"
              onClick={onNext}
              className="shrink-0 font-semibold underline hover:text-[#047857]"
            >
              ไปขั้นตอนถัดไป
            </button>
          </div>
        ) : null}
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-[#0F2922]">
          1. งานของคุณเป็นรูปแบบไหนครับ?
        </h2>
        <OptionCard
          selected={state.eventType === "outdoor_event"}
          onClick={() => selectEventType("outdoor_event")}
          icon={<Trees className="h-5 w-5" />}
          title="กิจกรรมลานกลางแจ้ง / โรงอาหาร (ไป-กลับ 1 วัน หรือหลายวัน)"
          badge="แนะนำสำหรับสโมสร/ชุมนุม"
          description="เช่น บายเนียร์ เฟรชชี่ไนท์ งานรับน้อง จัดที่ลานบานบุรีหรือโรงอาหาร ไม่ค้างคืน (จัดหลายวันไม่ต่อกันก็เลือกได้)"
        />
        <OptionCard
          selected={state.eventType === "indoor_seminar"}
          onClick={() => selectEventType("indoor_seminar")}
          icon={<Building2 className="h-5 w-5" />}
          title="อบรม / สัมมนา / ประชุมในห้องแอร์ (ไป-กลับ 1 วัน หรือหลายวัน)"
          description="จัดในห้องประชุมหรือห้องบรรยายคณะวิทย์ ไม่ค้างคืน ใช้แอร์และโปรเจกเตอร์ (ต่อเนื่องหรือไม่ต่อกันก็ได้)"
        />
        <OptionCard
          selected={state.eventType === "overnight_camp"}
          onClick={() => selectEventType("overnight_camp")}
          icon={<Tent className="h-5 w-5" />}
          title="ค่าย / กิจกรรมค้างคืนหลายวัน"
          description="มีที่พักค้างคืน มีรถบัส/รถตู้เดินทาง และมีอาหารครบหลายมื้อต่อวัน"
        />
      </div>
    </div>
  );
}

export function Step1Info({ state, setState }: Omit<StepProps, "onNext">) {
  const schedule = resolveSchedule(state.info);

  const updateInfo = (patch: Partial<WizardState["info"]>) =>
    setState((prev) => ({ ...prev, info: { ...prev.info, ...patch } }));

  const switchScheduleMode = (mode: "continuous" | "custom_days") => {
    if (mode === "custom_days") {
      const existing =
        state.info.customDays.length > 0
          ? state.info.customDays
          : [{ date: state.info.start, people: state.info.people || 100 }];
      updateInfo({ scheduleMode: "custom_days", customDays: existing });
    } else {
      updateInfo({ scheduleMode: "continuous" });
    }
  };

  const addCustomDay = () => {
    const list = state.info.customDays;
    const last = list[list.length - 1] ?? {
      date: state.info.start,
      people: state.info.people || 100,
    };
    const baseDate = new Date(last.date || state.info.start);
    if (!Number.isNaN(baseDate.getTime())) {
      baseDate.setDate(baseDate.getDate() + 7);
    }
    const nextDate = Number.isNaN(baseDate.getTime())
      ? last.date
      : baseDate.toISOString().slice(0, 10);
    updateInfo({
      customDays: [...list, { date: nextDate, people: last.people }],
    });
  };

  const updateCustomDay = (idx: number, patch: Partial<{ date: string; people: number }>) => {
    const next = state.info.customDays.map((item, i) =>
      i === idx ? { ...item, ...patch } : item
    );
    updateInfo({ customDays: next });
  };

  const removeCustomDay = (idx: number) => {
    if (state.info.customDays.length <= 1) return;
    updateInfo({
      customDays: state.info.customDays.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-5 rounded-2xl border border-[#D1E7DC] bg-white p-5 sm:p-6">
      <div>
        <h2 className="text-xl font-bold text-[#0F2922]">ข้อมูลทั่วไปของโครงการ</h2>
        <p className="mt-1 text-sm text-[#475569]">
          กรอกชื่อโครงการ วันจัดงาน และจำนวนผู้เข้าร่วมทั้งหมด (รวมทีมงานและแขก)
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="ev-name" className="block text-sm font-medium text-[#0F2922]">
            ชื่อโครงการ / กิจกรรม <span className="text-red-600">*</span>
          </label>
          <input
            id="ev-name"
            type="text"
            value={state.info.name}
            placeholder="เช่น โครงการปัจฉิมนิเทศนักศึกษาชั้นปีที่ 4 (Byenior 2569)"
            onChange={(e) => updateInfo({ name: e.target.value })}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2 text-base focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ev-org" className="block text-sm font-medium text-[#0F2922]">
              หน่วยงาน / ชุมนุมผู้จัด
            </label>
            <input
              id="ev-org"
              type="text"
              value={state.info.organization}
              onChange={(e) => updateInfo({ organization: e.target.value })}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2 text-base focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
            />
          </div>
          <div>
            <label htmlFor="ev-owner" className="block text-sm font-medium text-[#0F2922]">
              ผู้รับผิดชอบโครงการ
            </label>
            <input
              id="ev-owner"
              type="text"
              value={state.info.owner}
              placeholder="ชื่อ-สกุล ผู้ประสานงาน"
              onChange={(e) => updateInfo({ owner: e.target.value })}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2 text-base focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
            />
          </div>
        </div>

        <div>
          <label htmlFor="ev-venue" className="block text-sm font-medium text-[#0F2922]">
            สถานที่จัดงาน
          </label>
          <input
            id="ev-venue"
            type="text"
            value={state.info.venue}
            onChange={(e) => updateInfo({ venue: e.target.value })}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2 text-base focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
          />
        </div>

        {/* Schedule mode selector */}
        <div className="rounded-2xl border border-[#D1E7DC] bg-[#F5FAF7] p-4">
          <span className="block text-sm font-semibold text-[#0F2922]">
            รูปแบบวันจัดงาน
          </span>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => switchScheduleMode("continuous")}
              className={`min-h-[42px] rounded-xl border px-3 py-2 text-left text-xs font-semibold transition sm:text-sm ${
                state.info.scheduleMode === "continuous"
                  ? "border-[#047857] bg-white text-[#047857] shadow-sm"
                  : "border-[#CBD5E1] bg-white/60 text-[#475569] hover:border-[#059669]"
              }`}
            >
              วันเดียว / หลายวันต่อเนื่อง
            </button>
            <button
              type="button"
              onClick={() => switchScheduleMode("custom_days")}
              className={`min-h-[42px] rounded-xl border px-3 py-2 text-left text-xs font-semibold transition sm:text-sm ${
                state.info.scheduleMode === "custom_days"
                  ? "border-[#047857] bg-white text-[#047857] shadow-sm"
                  : "border-[#CBD5E1] bg-white/60 text-[#475569] hover:border-[#059669]"
              }`}
            >
              หลายวันไม่ต่อกัน / คนไม่เท่ากันแต่ละวัน
            </button>
          </div>

          {state.info.scheduleMode === "continuous" ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="ev-start" className="block text-sm font-medium text-[#0F2922]">
                  วันที่เริ่มงาน
                </label>
                <input
                  id="ev-start"
                  type="date"
                  value={state.info.start}
                  onChange={(e) => {
                    const start = e.target.value;
                    updateInfo({
                      start,
                      end: state.info.end < start ? start : state.info.end,
                    });
                  }}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-base focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
                />
              </div>
              <div>
                <label htmlFor="ev-end" className="block text-sm font-medium text-[#0F2922]">
                  วันที่สิ้นสุดงาน
                </label>
                <input
                  id="ev-end"
                  type="date"
                  value={state.info.end}
                  min={state.info.start}
                  onChange={(e) => updateInfo({ end: e.target.value })}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-base focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
                />
              </div>
              <NumberField
                id="ev-people"
                label="ผู้เข้าร่วมต่อวัน"
                value={state.info.people}
                unit="คน"
                min={1}
                onChange={(val) => updateInfo({ people: val ?? 1 })}
              />
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {state.info.customDays.map((entry, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-end gap-2.5 rounded-xl border border-[#D1E7DC] bg-white p-3"
                >
                  <div className="min-w-[140px] flex-1">
                    <label
                      htmlFor={`day-date-${idx}`}
                      className="block text-xs font-medium text-[#475569]"
                    >
                      วันที่จัดงานครั้งที่ {idx + 1}
                    </label>
                    <input
                      id={`day-date-${idx}`}
                      type="date"
                      value={entry.date}
                      onChange={(e) => updateCustomDay(idx, { date: e.target.value })}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-sm focus:border-[#047857] focus:outline-none"
                    />
                  </div>
                  <div className="w-36">
                    <NumberField
                      id={`day-people-${idx}`}
                      label="จำนวนคนวันนั้น"
                      value={entry.people}
                      unit="คน"
                      min={1}
                      onChange={(val) =>
                        updateCustomDay(idx, { people: val ?? 1 })
                      }
                    />
                  </div>
                  {state.info.customDays.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeCustomDay(idx)}
                      aria-label={`ลบวันที่ ${idx + 1}`}
                      className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              ))}
              <button
                type="button"
                onClick={addCustomDay}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-dashed border-[#047857] bg-white px-3.5 py-2 text-xs font-semibold text-[#047857] hover:bg-[#ECFDF5]"
              >
                <Plus className="h-4 w-4" />
                เพิ่มวันจัดงาน
              </button>
            </div>
          )}

          <div className="mt-3 rounded-xl bg-[#ECFDF5] px-3.5 py-2 text-xs font-medium text-[#065F46]">
            สรุประยะเวลา: จัดจริง <strong>{schedule.days} วัน</strong> · รวม{" "}
            <strong>{schedule.personDays.toLocaleString()} คน-วัน</strong> (สูงสุด{" "}
            {schedule.people.toLocaleString()} คน/วัน)
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            id="ev-target"
            label="เป้าหมายลดคาร์บอน (เทียบ BAU)"
            value={state.info.target}
            unit="%"
            min={1}
            hint="ค่ามาตรฐานคณะวิทย์ ม.อ. คือ 20%"
            onChange={(val) => updateInfo({ target: val ?? 20 })}
          />
          <div>
            <span className="block text-sm font-medium text-[#0F2922]">ระยะการประเมิน</span>
            <div className="mt-1.5 grid grid-cols-2 gap-3">
              {(["ก่อนจัดงาน", "หลังจัดงาน"] as const).map((phase) => (
                <button
                  key={phase}
                  type="button"
                  onClick={() => updateInfo({ phase })}
                  className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                    state.info.phase === phase
                      ? "border-[#047857] bg-[#ECFDF5] text-[#047857]"
                      : "border-[#CBD5E1] bg-white text-[#475569] hover:border-[#059669]"
                  }`}
                >
                  {phase}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* BAU Explanation Box */}
        <div className="rounded-2xl border border-[#D1E7DC] bg-[#F5FAF7] p-4">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#047857]" />
            <div className="text-sm leading-relaxed text-[#0F2922]">
              <div className="font-semibold">BAU (Business As Usual) คืออะไร?</div>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                <strong>BAU คือ "กรณีฐาน"</strong> หรือการจำลองว่าถ้าเราจัดงานนี้แบบปกติทั่วไปโดย
                <em>ไม่ได้ทำมาตรการลดคาร์บอนเลย</em> (เช่น แจกน้ำขวดพลาสติกทุกคน ใช้กล่องโฟม/พลาสติก
                พิมพ์เอกสารและป้ายไวนิล เปิดแอร์เต็มกำลัง) จะปล่อยก๊าซเรือนกระจกเท่าไร — จากนั้นระบบ SciPSU
                จะนำค่า <strong>BAU</strong> มาเทียบกับ <strong>Low Carbon</strong> (สิ่งที่เราจัดจริง)
                เพื่อคำนวณว่างานเราช่วยลดคาร์บอนได้กี่ % (เช่น เป้า 20%) ซึ่งเว็บนี้จะช่วยสร้างตัวเลขฝั่ง BAU
                ให้คุณอัตโนมัติครับ
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Step2Measures({ state, setState }: Omit<StepProps, "onNext">) {
  const toggle = (key: keyof WizardState["measures"], val: boolean) =>
    setState((prev) => ({
      ...prev,
      measures: { ...prev.measures, [key]: val },
    }));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#D1E7DC] bg-white p-5">
        <h2 className="text-xl font-bold text-[#0F2922]">
          มาตรการลดคาร์บอนที่งานนี้ทำจริง
        </h2>
        <p className="mt-1 text-sm text-[#475569]">
          เลือกข้อที่ทำจริง (เลือกได้หลายข้อ) ระบบจะใช้ข้อมูลนี้สร้างตัวเทียบ BAU และติ๊ก Checklist 25 ข้อให้อัตโนมัติ
        </p>
      </div>

      <div className="space-y-3">
        <CheckCard
          checked={state.measures.onlineReg}
          onChange={(v) => toggle("onlineReg", v)}
          icon={<Wifi className="h-5 w-5" />}
          title="ลงทะเบียน / ดูตาราง / โหวตผ่านออนไลน์"
          description="ลดการพิมพ์เอกสารแจก ใบลงทะเบียน และบัตรประจำตัวกระดาษ"
        />
        <CheckCard
          checked={state.measures.noAC}
          onChange={(v) => toggle("noAC", v)}
          icon={<Wind className="h-5 w-5" />}
          title="จัดพื้นที่เปิดโล่ง ไม่เปิดแอร์ (หรือคุมแอร์ ≥ 25°C)"
          description="ประหยัดพลังงานไฟฟ้าได้มากเมื่อเทียบกับหอประชุมติดแอร์เต็มกำลัง"
        />
        <CheckCard
          checked={state.measures.reducePlastic}
          onChange={(v) => toggle("reducePlastic", v)}
          icon={<CupSoda className="h-5 w-5" />}
          title="ลดขวดน้ำพลาสติก / หลอด / ภาชนะใช้แล้วทิ้ง"
          description="ใช้จานโรงอาหาร ตู้กดน้ำ หรือลดการแจกขวดพลาสติกทุกคน"
        />
        <CheckCard
          checked={state.measures.noVinylFoam}
          onChange={(v) => toggle("noVinylFoam", v)}
          icon={<Sparkles className="h-5 w-5" />}
          title="งดป้ายไวนิล ฟิวเจอร์บอร์ด โฟม และดอกไม้สด"
          description="ใช้จอ LED โปรเจกเตอร์ หรือของตกแต่งที่นำกลับมาใช้ซ้ำแทน"
        />
        <CheckCard
          checked={state.measures.wasteSorting}
          onChange={(v) => toggle("wasteSorting", v)}
          icon={<Recycle className="h-5 w-5" />}
          title="มีการคัดแยกขยะและส่งรีไซเคิล"
          description="ตั้งจุดแยกขยะทั่วไป ขยะอาหาร และขวดพลาสติก/กระดาษ"
        />
        <CheckCard
          checked={state.measures.walkCampus}
          onChange={(v) => toggle("walkCampus", v)}
          icon={<Footprints className="h-5 w-5" />}
          title="ผู้เข้าร่วมส่วนใหญ่เดินเท้าหรือเดินทางใกล้ใน ม.อ."
          description="จัดในคณะ ทำให้ผู้เข้าร่วมจากหอพักเดินเท้าหรือใช้รถรางได้"
        />
        <CheckCard
          checked={state.measures.couponFood}
          onChange={(v) => toggle("couponFood", v)}
          icon={<Utensils className="h-5 w-5" />}
          title="จัดปริมาณอาหารพอดีคน (ระบบคูปอง / สั่งตามยอดลงทะเบียน)"
          description="ช่วยลดขยะอาหารเหลือทิ้งได้ประมาณ 30–50%"
        />
      </div>
    </div>
  );
}

export function Step3Food({ state, setState }: Omit<StepProps, "onNext">) {
  const d = resolveDerivedValues(state);
  const updateFood = (patch: Partial<WizardState["food"]>) =>
    setState((prev) => ({ ...prev, food: { ...prev.food, ...patch } }));

  const toggleTableware = (
    opt: WizardState["food"]["tablewareOptions"][number],
    checked: boolean
  ) => {
    const current = state.food.tablewareOptions;
    const next = checked
      ? Array.from(new Set([...current, opt]))
      : current.filter((x) => x !== opt);
    updateFood({ tablewareOptions: next });
  };

  const tablewareCards: Array<{
    id: WizardState["food"]["tablewareOptions"][number];
    icon: React.ReactNode;
    title: string;
    description: string;
  }> = [
    {
      id: "reusable",
      icon: <Utensils className="h-5 w-5" />,
      title: "ภาชนะใช้ซ้ำ / จานโรงอาหาร / ตู้กดน้ำ",
      description: "ใช้จานชามโรงอาหาร แก้วส่วนตัว หรือเหยือก/ตู้กดน้ำ (ช่วยลดพลาสติก)",
    },
    {
      id: "pet_bottles",
      icon: <CupSoda className="h-5 w-5" />,
      title: "แจกน้ำดื่มขวด PET 600 ml",
      description: "แจกน้ำขวดให้ผู้เข้าร่วม หรือเฉพาะทีมงานและแขกผู้ใหญ่",
    },
    {
      id: "plastic_trays",
      icon: <CupSoda className="h-5 w-5" />,
      title: "ใช้กล่อง / ถาดอาหารพลาสติก + ช้อนส้อมพลาสติก",
      description: "มีอาหารใส่กล่องพลาสติก PP หรือแจกช้อนส้อมพลาสติกใช้แล้วทิ้ง",
    },
    {
      id: "plastic_cups",
      icon: <CupSoda className="h-5 w-5" />,
      title: "ใช้แก้วพลาสติก PET + หลอดพลาสติก",
      description: "มีเครื่องดื่มใส่แก้วพลาสติกหรือแจกหลอดดูดน้ำ",
    },
    {
      id: "vendor_booths",
      icon: <Store className="h-5 w-5" />,
      title: "มีบูธ / ร้านค้าขายอาหารและเครื่องดื่มในงาน",
      description: "เช่น ซุ้มขายน้ำ ขนม ของกินเล่นของนักศึกษาหรือร้านค้า (บวกภาชนะและขยะเพิ่มให้อัตโนมัติ)",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#D1E7DC] bg-white p-5 sm:p-6">
        <h2 className="text-xl font-bold text-[#0F2922]">อาหาร เครื่องดื่ม และภาชนะ</h2>
        <p className="mt-1 text-sm text-[#475569]">
          คำนวณจากฐาน {d.people} คน × {d.days} วัน = {d.personDays} คน-วัน (รวม {d.totalMeals} มื้อหลัก)
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="food-meals"
            label="จำนวนมื้ออาหารหลักต่อคนต่อวัน"
            value={state.food.mealsPerDay}
            unit="มื้อ/วัน"
            min={0}
            step={1}
            hint="งานครึ่งวัน/เย็นใส่ 1, เต็มวันใส่ 2–3, ไม่มีมื้อหลักใส่ 0"
            onChange={(v) => updateFood({ mealsPerDay: v ?? 0 })}
          />
          <NumberField
            id="food-snacks"
            label="อาหารว่าง / เบรก (รวมทั้งงาน)"
            value={state.food.snacksCount}
            unit="ชุด"
            min={0}
            hint="เช่น เบรกผู้บริหาร 15 ชุด หรือทุกคน 100 ชุด"
            onChange={(v) => updateFood({ snacksCount: v ?? 0 })}
          />
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="text-base font-semibold text-[#0F2922]">
            รูปแบบภาชนะ น้ำดื่ม และการขายของในงานจริง
          </h3>
          <p className="text-xs text-[#64748B]">
            เลือกได้มากกว่า 1 ข้อ หากงานใช้หลายรูปแบบร่วมกันหรือมีร้านค้าขายของในงาน
          </p>
        </div>
        {tablewareCards.map((card) => {
          const checked = state.food.tablewareOptions.includes(card.id);
          return (
            <div key={card.id} className="space-y-2">
              <CheckCard
                checked={checked}
                onChange={(next) => toggleTableware(card.id, next)}
                icon={card.icon}
                title={card.title}
                description={card.description}
              />
              {card.id === "vendor_booths" && checked ? (
                <div className="ml-4 rounded-xl border border-[#D1E7DC] bg-white px-4 py-3 sm:ml-8">
                  <div className="max-w-sm">
                    <NumberField
                      id="food-vendor-sales"
                      label="ประมาณจำนวนออเดอร์ / แก้วที่ขายได้ในโซนบูธ (ว่างไว้ = ~50% ของคน-วัน)"
                      value={state.food.vendorSalesCount}
                      placeholder={String(Math.round(d.personDays * 0.5))}
                      unit="ชุด/แก้ว"
                      nullable
                      onChange={(v) => updateFood({ vendorSalesCount: v })}
                    />
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <AdvancedPanel
        summaryText={`ค่าปัจจุบัน: น้ำขวด ${d.petBottles} · แก้ว PET ${d.petCups} · ถาด PP ${d.ppTrays} · ขยะอาหาร ${d.foodWasteLow} กก.`}
        onReset={() =>
          updateFood({
            petBottles: null,
            petCups: null,
            ppTrays: null,
            ppCutlery: null,
            ppStraws: null,
            foodWasteKg: null,
          })
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            id="food-veg"
            label="อาหารมังสวิรัติ (หักจากมื้อปกติ)"
            value={state.food.vegCount}
            unit="มื้อ"
            onChange={(v) => updateFood({ vegCount: v ?? 0 })}
          />
          <NumberField
            id="food-coffee"
            label="กาแฟใส่นม"
            value={state.food.coffeeCount}
            unit="แก้ว"
            onChange={(v) => updateFood({ coffeeCount: v ?? 0 })}
          />
          <NumberField
            id="food-pet-bottles"
            label="ขวดน้ำ PET 600 ml"
            value={state.food.petBottles}
            placeholder={String(d.petBottles)}
            unit="ขวด"
            nullable
            onChange={(v) => updateFood({ petBottles: v })}
          />
          <NumberField
            id="food-pet-cups"
            label="แก้วพลาสติก PET"
            value={state.food.petCups}
            placeholder={String(d.petCups)}
            unit="แก้ว"
            nullable
            onChange={(v) => updateFood({ petCups: v })}
          />
          <NumberField
            id="food-pp-trays"
            label="ถาด/กล่องอาหารพลาสติก PP"
            value={state.food.ppTrays}
            placeholder={String(d.ppTrays)}
            unit="ชุด"
            nullable
            onChange={(v) => updateFood({ ppTrays: v })}
          />
          <NumberField
            id="food-pp-cutlery"
            label="ช้อนส้อมพลาสติก PP"
            value={state.food.ppCutlery}
            placeholder={String(d.ppCutlery)}
            unit="คู่"
            nullable
            onChange={(v) => updateFood({ ppCutlery: v })}
          />
          <NumberField
            id="food-pp-straws"
            label="หลอดพลาสติก PP"
            value={state.food.ppStraws}
            placeholder={String(d.ppStraws)}
            unit="หลอด"
            nullable
            onChange={(v) => updateFood({ ppStraws: v })}
          />
          <NumberField
            id="food-waste"
            label="ขยะอาหารเหลือทิ้ง (Low Carbon)"
            value={state.food.foodWasteKg}
            placeholder={String(d.foodWasteLow)}
            unit="กก."
            step={0.5}
            nullable
            onChange={(v) => updateFood({ foodWasteKg: v })}
          />
        </div>
      </AdvancedPanel>
    </div>
  );
}

export function Step4Energy({ state, setState }: Omit<StepProps, "onNext">) {
  const d = resolveDerivedValues(state);
  const updateEnergy = (patch: Partial<WizardState["energy"]>) =>
    setState((prev) => ({ ...prev, energy: { ...prev.energy, ...patch } }));

  const togglePowerPreset = (preset: WizardState["energy"]["powerPresets"][number], checked: boolean) => {
    const current = state.energy.powerPresets;
    const next = checked
      ? Array.from(new Set([...current, preset]))
      : current.filter((p) => p !== preset);
    updateEnergy({ powerPresets: next });
  };

  const setZoneHours = (preset: WizardState["energy"]["powerPresets"][number], hours: number | null) => {
    const nextHours = { ...state.energy.powerPresetHours };
    if (hours === null) {
      delete nextHours[preset];
    } else {
      nextHours[preset] = hours;
    }
    updateEnergy({ powerPresetHours: nextHours });
  };

  const zoneCards: Array<{
    id: WizardState["energy"]["powerPresets"][number];
    icon: React.ReactNode;
    title: string;
    description: string;
  }> = [
    {
      id: "open_air_av",
      icon: <Zap className="h-5 w-5" />,
      title: "พื้นที่เปิดโล่ง (ไม่เปิดแอร์) + แสง-เสียง จอ LED / Photobooth",
      description: "ใช้ไฟคณะเฉพาะระบบเสียง จอ LED ไฟส่องสว่าง และพัดลมลาน/โรงอาหาร",
    },
    {
      id: "open_air_basic",
      icon: <Lightbulb className="h-5 w-5" />,
      title: "พื้นที่เปิดโล่ง + เครื่องเสียงและไฟส่องสว่างทั่วไป",
      description: "งานขนาดย่อม ไม่มีจอ LED ใหญ่ ใช้ไฟเฉพาะไมค์ ลำโพง และไฟส่องสว่าง",
    },
    {
      id: "indoor_ac_eco",
      icon: <Wind className="h-5 w-5" />,
      title: "ห้องประชุมติดแอร์ (คุมอุณหภูมิ ≥ 25°C + ปิดไฟเมื่อไม่ใช้)",
      description: "ประหยัดไฟกว่าห้องแอร์ปกติประมาณ 20–25%",
    },
    {
      id: "indoor_ac_full",
      icon: <Building2 className="h-5 w-5" />,
      title: "ห้องประชุมติดแอร์เต็มกำลัง",
      description: "เปิดแอร์และระบบโสตทัศนูปกรณ์เต็มรูปแบบตลอดงาน",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#D1E7DC] bg-white p-5 sm:p-6">
        <h2 className="text-xl font-bold text-[#0F2922]">พลังงานไฟฟ้าที่ใช้ในงาน</h2>
        <p className="mt-1 text-sm text-[#475569]">
          ไม่ต้องมีมิเตอร์ไฟแยก ระบบช่วยแปลงชั่วโมงจัดงานและอุปกรณ์เป็นหน่วยไฟฟ้า (kWh) ให้
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="en-hours"
            label="ระยะเวลาช่วงจัดงานจริง (ค่าเริ่มต้น)"
            value={state.energy.eventHours}
            unit="ชั่วโมง"
            step={0.5}
            onChange={(v) => updateEnergy({ eventHours: v ?? 0 })}
          />
          <NumberField
            id="en-prep"
            label="ระยะเวลาเตรียมงาน / ซ้อม / รื้อถอน"
            value={state.energy.prepHours}
            unit="ชั่วโมง"
            step={0.5}
            onChange={(v) => updateEnergy({ prepHours: v ?? 0 })}
          />
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="text-base font-semibold text-[#0F2922]">
            ชุดอุปกรณ์ไฟฟ้าและโซนที่ใช้ในวันงาน
          </h3>
          <p className="text-xs text-[#64748B]">
            เลือกได้มากกว่า 1 ข้อ หากงานใช้ทั้งพื้นที่เปิดโล่งและห้องประชุมติดแอร์ร่วมกัน
          </p>
        </div>
        {zoneCards.map((card) => {
          const checked = state.energy.powerPresets.includes(card.id);
          const customHrs = state.energy.powerPresetHours[card.id] ?? null;
          return (
            <div key={card.id} className="space-y-2">
              <CheckCard
                checked={checked}
                onChange={(next) => togglePowerPreset(card.id, next)}
                icon={card.icon}
                title={card.title}
                description={card.description}
              />
              {checked ? (
                <div className="ml-4 rounded-xl border border-[#D1E7DC] bg-white px-4 py-3 sm:ml-8">
                  <div className="max-w-xs">
                    <NumberField
                      id={`en-zone-hrs-${card.id}`}
                      label="ระยะเวลาที่ใช้โซนนี้ (ว่างไว้ = ใช้ค่าเริ่มต้นด้านบน)"
                      value={customHrs}
                      placeholder={String(state.energy.eventHours)}
                      unit="ชั่วโมง"
                      step={0.5}
                      nullable
                      onChange={(v) => setZoneHours(card.id, v)}
                    />
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#D1E7DC] bg-white p-4">
        <label className="flex cursor-pointer items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-[#0F2922]">
              มีการใช้เครื่องปั่นไฟ (Generator) หรือไม่?
            </div>
            <div className="text-xs text-[#64748B]">
              หากใช้ไฟคณะทั้งหมด ให้ปิดไว้ (ค่าจะเป็น 0)
            </div>
          </div>
          <input
            type="checkbox"
            checked={state.energy.hasGenerator}
            onChange={(e) => updateEnergy({ hasGenerator: e.target.checked })}
            className="h-5 w-5 accent-[#047857]"
          />
        </label>
        {state.energy.hasGenerator ? (
          <div className="mt-3 border-t border-[#E2EFE8] pt-3">
            <NumberField
              id="en-gen"
              label="ปริมาณน้ำมันเครื่องปั่นไฟที่ใช้"
              value={state.energy.generatorLiters}
              unit="ลิตร"
              onChange={(v) => updateEnergy({ generatorLiters: v ?? 0 })}
            />
          </div>
        ) : null}
      </div>

      <AdvancedPanel
        summaryText={`คำนวณอัตโนมัติ: จัดจริง ${d.lowEventKwh} + ${d.lowPrepKwh} kWh · BAU ${d.bauEventKwh} + ${d.bauPrepKwh} kWh`}
        onReset={() =>
          updateEnergy({
            lowEventKwh: null,
            lowPrepKwh: null,
            bauEventKwh: null,
            bauPrepKwh: null,
          })
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            id="en-low-ev"
            label="ไฟฟ้าระหว่างจัดงาน (Low Carbon)"
            value={state.energy.lowEventKwh}
            placeholder={String(d.lowEventKwh)}
            unit="kWh"
            nullable
            onChange={(v) => updateEnergy({ lowEventKwh: v })}
          />
          <NumberField
            id="en-low-prep"
            label="ไฟฟ้าเตรียมงาน/รื้อถอน (Low Carbon)"
            value={state.energy.lowPrepKwh}
            placeholder={String(d.lowPrepKwh)}
            unit="kWh"
            nullable
            onChange={(v) => updateEnergy({ lowPrepKwh: v })}
          />
          <NumberField
            id="en-bau-ev"
            label="ไฟฟ้าระหว่างจัดงาน (BAU)"
            value={state.energy.bauEventKwh}
            placeholder={String(d.bauEventKwh)}
            unit="kWh"
            nullable
            onChange={(v) => updateEnergy({ bauEventKwh: v })}
          />
          <NumberField
            id="en-bau-prep"
            label="ไฟฟ้าเตรียมงาน/รื้อถอน (BAU)"
            value={state.energy.bauPrepKwh}
            placeholder={String(d.bauPrepKwh)}
            unit="kWh"
            nullable
            onChange={(v) => updateEnergy({ bauPrepKwh: v })}
          />
        </div>
      </AdvancedPanel>
    </div>
  );
}

export function Step5Travel({ state, setState }: Omit<StepProps, "onNext">) {
  const d = resolveDerivedValues(state);
  const updateTravel = (patch: Partial<WizardState["travel"]>) =>
    setState((prev) => ({ ...prev, travel: { ...prev.travel, ...patch } }));

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#D1E7DC] bg-white p-5">
        <h2 className="text-xl font-bold text-[#0F2922]">การเดินทาง ขนส่งอุปกรณ์ และที่พัก</h2>
        <p className="mt-1 text-sm text-[#475569]">
          เลือกรูปแบบการเดินทางส่วนใหญ่ของผู้เข้าร่วม ({d.people} คน)
        </p>
      </div>

      <div className="space-y-3">
        <OptionCard
          selected={state.travel.travelPreset === "campus_walk"}
          onClick={() => updateTravel({ travelPreset: "campus_walk" })}
          icon={<Footprints className="h-5 w-5" />}
          title="เดินเท้าจากหอใน ~40% · มอเตอร์ไซค์หอนอก ~50% · รถยนต์ ~10%"
          badge="พบบ่อยใน ม.อ."
          description="เหมาะกับงานนักศึกษาในคณะวิทยาศาสตร์"
        />
        <OptionCard
          selected={state.travel.travelPreset === "campus_moto"}
          onClick={() => updateTravel({ travelPreset: "campus_moto" })}
          icon={<Car className="h-5 w-5" />}
          title="มอเตอร์ไซค์เป็นหลัก ~75% · เดินเท้า ~15% · รถยนต์ ~10%"
          description="ผู้ร่วมงานส่วนใหญ่อยู่หอนอกรอบ ม.อ."
        />
        <OptionCard
          selected={state.travel.travelPreset === "city_commute"}
          onClick={() => updateTravel({ travelPreset: "city_commute" })}
          icon={<Car className="h-5 w-5" />}
          title="เดินทางจากในเมือง/ต่างอำเภอ (รถยนต์มากขึ้น)"
          description="เหมาะกับงานอบรม/สัมมนาที่มีบุคคลภายนอกหรือผู้บริหารร่วมงาน"
        />
        <OptionCard
          selected={state.travel.travelPreset === "bus_carpool"}
          onClick={() => updateTravel({ travelPreset: "bus_carpool" })}
          icon={<Bus className="h-5 w-5" />}
          title="เหมารถบัส / รถตู้เดินทางร่วมกัน"
          description="เหมาะกับค่ายนอกสถานที่หรือทัศนศึกษา"
        />
      </div>

      <div className="rounded-2xl border border-[#D1E7DC] bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            id="tr-pickup"
            label="รถกระบะขนอุปกรณ์แสง-เสียง/ซุ้ม"
            value={state.travel.pickupCount}
            unit="คัน"
            onChange={(v) => updateTravel({ pickupCount: v ?? 0 })}
          />
          <NumberField
            id="tr-pickup-km"
            label="ระยะทางไป-กลับต่อคัน"
            value={state.travel.pickupKm}
            unit="กม."
            onChange={(v) => updateTravel({ pickupKm: v ?? 0 })}
          />
        </div>

        <label className="mt-4 flex cursor-pointer items-center justify-between gap-4 border-t border-[#E2EFE8] pt-4">
          <div className="flex items-center gap-2.5">
            <Hotel className="h-5 w-5 text-[#047857]" />
            <div>
              <div className="text-sm font-semibold text-[#0F2922]">
                มีผู้เดินทางด้วยเครื่องบิน หรือพักค้างคืนโรงแรม
              </div>
              <div className="text-xs text-[#64748B]">
                ถ้าเป็นงานไป-กลับภายใน ม.อ. ให้ปิดไว้
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={state.travel.hasFlightsOrHotel}
            onChange={(e) => updateTravel({ hasFlightsOrHotel: e.target.checked })}
            className="h-5 w-5 accent-[#047857]"
          />
        </label>

        {state.travel.hasFlightsOrHotel ? (
          <div className="mt-4 grid gap-4 border-t border-[#E2EFE8] pt-4 sm:grid-cols-2">
            <NumberField
              id="tr-flight"
              label="เที่ยวบินในประเทศ (ค่า kgCO₂e รวม)"
              value={state.travel.domesticFlightKg}
              unit="kgCO₂e"
              onChange={(v) => updateTravel({ domesticFlightKg: v ?? 0 })}
            />
            <div>
              <label htmlFor="tr-stars" className="block text-sm font-medium text-[#0F2922]">
                ระดับที่พัก
              </label>
              <select
                id="tr-stars"
                value={state.travel.hotelStars}
                onChange={(e) =>
                  updateTravel({ hotelStars: Number(e.target.value) as 1 | 3 | 4 | 5 })
                }
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-base focus:border-[#047857] focus:outline-none"
              >
                <option value={1}>ที่พัก 1–2 ดาว / ค่าย</option>
                <option value={3}>ที่พัก 3 ดาว</option>
                <option value={4}>ที่พัก 4 ดาว</option>
                <option value={5}>ที่พัก 5 ดาว</option>
              </select>
            </div>
            <NumberField
              id="tr-guests"
              label="จำนวนผู้เข้าพัก"
              value={state.travel.hotelGuests}
              unit="คน"
              onChange={(v) => updateTravel({ hotelGuests: v ?? 0 })}
            />
            <NumberField
              id="tr-nights"
              label="จำนวนคืนที่เข้าพัก"
              value={state.travel.hotelNights}
              unit="คืน"
              onChange={(v) => updateTravel({ hotelNights: v ?? 0 })}
            />
          </div>
        ) : null}
      </div>

      <AdvancedPanel
        summaryText={`ค่าปัจจุบัน: รถยนต์ ${d.carCount} คัน (${d.carKm} กม.) · จักรยานยนต์ ${d.motoCount} คัน (${d.motoKm} กม.)`}
        onReset={() =>
          updateTravel({
            carCount: null,
            carKm: null,
            motoCount: null,
            motoKm: null,
            busCount: null,
            busKm: null,
            vanCount: null,
            vanKm: null,
          })
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField id="tr-car-n" label="จำนวนรถยนต์" value={state.travel.carCount} placeholder={String(d.carCount)} unit="คัน" nullable onChange={(v) => updateTravel({ carCount: v })} />
          <NumberField id="tr-car-km" label="ระยะทางรถยนต์ไป-กลับ" value={state.travel.carKm} placeholder={String(d.carKm)} unit="กม." nullable onChange={(v) => updateTravel({ carKm: v })} />
          <NumberField id="tr-moto-n" label="จำนวนจักรยานยนต์" value={state.travel.motoCount} placeholder={String(d.motoCount)} unit="คัน" nullable onChange={(v) => updateTravel({ motoCount: v })} />
          <NumberField id="tr-moto-km" label="ระยะทางจักรยานยนต์ไป-กลับ" value={state.travel.motoKm} placeholder={String(d.motoKm)} unit="กม." nullable onChange={(v) => updateTravel({ motoKm: v })} />
          <NumberField id="tr-bus-n" label="จำนวนรถบัส" value={state.travel.busCount} placeholder={String(d.busCount)} unit="คัน" nullable onChange={(v) => updateTravel({ busCount: v })} />
          <NumberField id="tr-bus-km" label="ระยะทางรถบัสไป-กลับ" value={state.travel.busKm} placeholder={String(d.busKm)} unit="กม." nullable onChange={(v) => updateTravel({ busKm: v })} />
          <NumberField id="tr-van-n" label="จำนวนรถตู้" value={state.travel.vanCount} placeholder={String(d.vanCount)} unit="คัน" nullable onChange={(v) => updateTravel({ vanCount: v })} />
          <NumberField id="tr-van-km" label="ระยะทางรถตู้ไป-กลับ" value={state.travel.vanKm} placeholder={String(d.vanKm)} unit="กม." nullable onChange={(v) => updateTravel({ vanKm: v })} />
        </div>
      </AdvancedPanel>
    </div>
  );
}

export function Step6Materials({ state, setState }: Omit<StepProps, "onNext">) {
  const d = resolveDerivedValues(state);
  const updateMat = (patch: Partial<WizardState["materials"]>) =>
    setState((prev) => ({ ...prev, materials: { ...prev.materials, ...patch } }));

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#D1E7DC] bg-white p-5 sm:p-6">
        <h2 className="text-xl font-bold text-[#0F2922]">
          กระดาษ ของตกแต่ง ของที่ระลึก และขยะ
        </h2>
        <p className="mt-1 text-sm text-[#475569]">
          ระบุเฉพาะวัสดุที่มีการใช้จริงในงาน (อันไหนไม่ได้ใช้ให้ใส่ 0 ระบบจะใส่เหตุผลให้อัตโนมัติ)
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumberField
            id="mat-a4"
            label="กระดาษ A4 ที่พิมพ์ใช้จริง"
            value={state.materials.a4Sheets}
            unit="แผ่น"
            hint="เช่น สคริปต์พิธีกร ใบเซ็นชื่อ"
            onChange={(v) => updateMat({ a4Sheets: v ?? 0 })}
          />
          <NumberField
            id="mat-paper-plate"
            label="จานกระดาษ / กระดาษชนิดอื่น"
            value={state.materials.paperPlates}
            unit="ใบ/ชิ้น"
            hint="เช่น จานกระดาษคงคลัง (~15 กรัม/ใบ)"
            onChange={(v) => updateMat({ paperPlates: v ?? 0 })}
          />
          <NumberField
            id="mat-vinyl"
            label="ป้ายไวนิล PVC"
            value={state.materials.vinylCount}
            unit="ผืน"
            onChange={(v) => updateMat({ vinylCount: v ?? 0 })}
          />
          <NumberField
            id="mat-fb"
            label="ฟิวเจอร์บอร์ด PP"
            value={state.materials.futureboardCount}
            unit="แผ่น"
            onChange={(v) => updateMat({ futureboardCount: v ?? 0 })}
          />
          <NumberField
            id="mat-foam"
            label="โฟมตกแต่ง PU"
            value={state.materials.foamKg}
            unit="กก."
            step={0.5}
            onChange={(v) => updateMat({ foamKg: v ?? 0 })}
          />
          <NumberField
            id="mat-flower"
            label="ดอกไม้สด"
            value={state.materials.flowersKg}
            unit="กก."
            step={0.5}
            onChange={(v) => updateMat({ flowersKg: v ?? 0 })}
          />
          <NumberField
            id="mat-souvenir"
            label="ของที่ระลึก / รางวัล / Give Away"
            value={state.materials.souvenirsCount}
            unit="ชิ้น"
            onChange={(v) => updateMat({ souvenirsCount: v ?? 0 })}
          />
          <div className="flex items-end">
            <label className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#CBD5E1] px-3.5 py-2">
              <span className="text-sm font-medium text-[#0F2922]">
                ใช้ของตกแต่งเดิมที่นำมาใช้ซ้ำได้
              </span>
              <input
                type="checkbox"
                checked={state.materials.reuseDecor}
                onChange={(e) => updateMat({ reuseDecor: e.target.checked })}
                className="h-5 w-5 accent-[#047857]"
              />
            </label>
          </div>
        </div>
      </div>

      <AdvancedPanel
        title="ปรับปริมาณขยะทั่วไปและขยะรีไซเคิลเอง (ไม่บังคับ)"
        summaryText={`คำนวณอัตโนมัติ: ขยะทั่วไป ${d.generalWasteLow} กก. · ส่งรีไซเคิล ${d.recycleWasteLow} กก.`}
        onReset={() => updateMat({ generalWasteKg: null, recycleWasteKg: null })}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            id="mat-gen-waste"
            label="ขยะทั่วไปตามเส้นทางกำจัด"
            value={state.materials.generalWasteKg}
            placeholder={String(d.generalWasteLow)}
            unit="กก."
            step={0.5}
            nullable
            onChange={(v) => updateMat({ generalWasteKg: v })}
          />
          <NumberField
            id="mat-rec-waste"
            label="ขยะส่งรีไซเคิล"
            value={state.materials.recycleWasteKg}
            placeholder={String(d.recycleWasteLow)}
            unit="กก."
            step={0.5}
            nullable
            onChange={(v) => updateMat({ recycleWasteKg: v })}
          />
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-[#64748B]">
          <FileText className="h-3.5 w-3.5 shrink-0" />
          ค่าน้ำประปา ({(d.personDays * 0.01).toFixed(2)} m³) และน้ำเสีย ({d.personDays} คน-วัน) ระบบคำนวณให้ตามยอดผู้ร่วมงานอัตโนมัติ
        </p>
      </AdvancedPanel>
    </div>
  );
}
