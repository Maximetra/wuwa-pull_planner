"use client";

const clamp = (n: number, min: number, max: number) =>
  Number.isFinite(n) ? Math.min(max, Math.max(min, Math.trunc(n))) : min;

function NumberSlider({
  label,
  caption,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  caption: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs opacity-60">{caption}</span>
      <input
        type="number"
        aria-label={`${label} — ${caption}`}
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(clamp(e.target.valueAsNumber, min, max))}
        className="rounded-lg border border-white/20 bg-[#111] px-2 py-2 text-white"
      />
      <input
        type="range"
        aria-label={`${label} — ${caption}`}
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-blue-500"
      />
    </div>
  );
}

/** Deux valeurs « niveau actuel → niveau visé » avec champ numérique et curseur. */
export function RangeField({
  label,
  min,
  max,
  from,
  to,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  from: number;
  to: number;
  onChange: (from: number, to: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="text-sm font-bold">{label}</div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
        <NumberSlider
          label={label}
          caption="Actuel"
          value={from}
          min={min}
          max={max}
          onChange={(v) => onChange(v, to)}
        />
        <div className="pt-8 text-lg opacity-80">→</div>
        <NumberSlider
          label={label}
          caption="Visé"
          value={to}
          min={min}
          max={max}
          onChange={(v) => onChange(from, v)}
        />
      </div>
    </div>
  );
}
