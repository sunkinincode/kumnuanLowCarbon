import { Check, ChevronDown, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

interface OptionCardProps {
  selected: boolean;
  onClick: () => void;
  icon: ReactNode;
  title: string;
  description: string;
  badge?: string;
}

export function OptionCard({
  selected,
  onClick,
  icon,
  title,
  description,
  badge,
}: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group relative flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 ${
        selected
          ? "border-[#047857] bg-[#ECFDF5] shadow-sm ring-1 ring-[#047857]"
          : "border-[#D1E7DC] bg-white hover:border-[#059669] hover:bg-[#F9FCFA]"
      }`}
    >
      <div
        className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
          selected
            ? "bg-[#047857] text-white"
            : "bg-[#ECFDF5] text-[#047857] group-hover:bg-[#D1FAE5]"
        }`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-base font-semibold text-[#0F2922]">{title}</span>
          {badge ? (
            <span className="rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-xs font-medium text-[#065F46]">
              {badge}
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-sm leading-relaxed text-[#475569]">{description}</p>
      </div>
      <div
        className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
          selected
            ? "border-[#047857] bg-[#047857] text-white"
            : "border-[#CBD5E1] bg-white"
        }`}
        aria-hidden="true"
      >
        {selected ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : null}
      </div>
    </button>
  );
}

interface CheckCardProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  icon: ReactNode;
  title: string;
  description: string;
}

export function CheckCard({
  checked,
  onChange,
  icon,
  title,
  description,
}: CheckCardProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      role="checkbox"
      aria-checked={checked}
      className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 ${
        checked
          ? "border-[#047857] bg-[#ECFDF5] shadow-sm"
          : "border-[#D1E7DC] bg-white hover:border-[#059669]"
      }`}
    >
      <div
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
          checked
            ? "border-[#047857] bg-[#047857] text-white"
            : "border-[#94A3B8] bg-white"
        }`}
        aria-hidden="true"
      >
        {checked ? <Check className="h-4 w-4 stroke-[2.5]" /> : null}
      </div>
      <div className="mt-0.5 shrink-0 text-[#047857]" aria-hidden="true">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-semibold text-[#0F2922]">{title}</div>
        <p className="mt-0.5 text-sm leading-relaxed text-[#475569]">{description}</p>
      </div>
    </button>
  );
}

interface NumberFieldProps {
  id: string;
  label: string;
  value: number | null;
  placeholder?: string;
  unit?: string;
  hint?: string;
  min?: number;
  step?: number;
  onChange: (val: number | null) => void;
  nullable?: boolean;
}

export function NumberField({
  id,
  label,
  value,
  placeholder,
  unit,
  hint,
  min = 0,
  step = 1,
  onChange,
  nullable = false,
}: NumberFieldProps) {
  const [text, setText] = useState(value === null ? "" : String(value));
  const focusedRef = useRef(false);

  useEffect(() => {
    if (!focusedRef.current) {
      setText(value === null ? "" : String(value));
    }
  }, [value]);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-[#0F2922]">
        {label}
      </label>
      <div className="relative mt-1.5 flex items-center">
        <input
          id={id}
          type="number"
          min={min}
          step={step}
          value={text}
          placeholder={placeholder}
          onFocus={() => {
            focusedRef.current = true;
          }}
          onChange={(e) => {
            const raw = e.target.value;
            setText(raw);
            if (raw === "") {
              onChange(nullable ? null : 0);
            } else if (!raw.endsWith(".")) {
              const num = Number(raw);
              if (!Number.isNaN(num)) {
                onChange(Math.max(min, num));
              }
            }
          }}
          onBlur={() => {
            focusedRef.current = false;
            if (text === "") {
              if (nullable) {
                onChange(null);
              } else {
                const fallback = Math.max(min, 0);
                onChange(fallback);
                setText(String(fallback));
              }
            } else {
              const num = Number(text);
              const normalized = Number.isNaN(num) ? Math.max(min, 0) : Math.max(min, num);
              onChange(normalized);
              setText(String(normalized));
            }
          }}
          className="min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 pr-16 text-base text-[#0F2922] transition focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
        />
        {unit ? (
          <span className="pointer-events-none absolute right-3.5 text-sm font-medium text-[#64748B]">
            {unit}
          </span>
        ) : null}
      </div>
      {hint ? <p className="mt-1 text-xs text-[#64748B]">{hint}</p> : null}
    </div>
  );
}

interface AdvancedPanelProps {
  title?: string;
  summaryText: string;
  onReset?: () => void;
  children: ReactNode;
}

export function AdvancedPanel({
  title = "ปรับตัวเลขละเอียดเอง (ไม่บังคับ)",
  summaryText,
  onReset,
  children,
}: AdvancedPanelProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-[#D1E7DC] bg-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#F9FCFA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
      >
        <div>
          <div className="text-sm font-semibold text-[#047857]">{title}</div>
          <div className="text-xs text-[#64748B]">{summaryText}</div>
        </div>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-[#047857] transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open ? (
        <div className="border-t border-[#E2EFE8] px-4 py-4">
          {onReset ? (
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#047857] hover:bg-[#ECFDF5]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                คืนค่าอัตโนมัติ
              </button>
            </div>
          ) : null}
          {children}
        </div>
      ) : null}
    </div>
  );
}
