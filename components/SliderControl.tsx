"use client";

type SliderControlProps = {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
};

export function SliderControl({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  formatValue,
}: SliderControlProps) {
  return (
    <label className="grid gap-2">
      <span className="flex items-center justify-between text-sm font-medium text-slate-800">
        {label}
        <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-1 text-xs text-sky-800">
          {formatValue ? formatValue(value) : value}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-sky-600"
      />
    </label>
  );
}
