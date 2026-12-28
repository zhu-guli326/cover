import type { CSSProperties } from 'react';

interface SliderRowProps {
  id: string;
  label: string;
  min: number;
  max: number;
  value: number;
  /** 填充条的起点，默认从最小值开始；左右/上下这类双向滑杆从 0 开始 */
  origin?: number;
  display: string;
  onChange: (value: number) => void;
}

export function SliderRow({
  id,
  label,
  min,
  max,
  value,
  origin = min,
  display,
  onChange,
}: SliderRowProps) {
  const toPercent = (n: number) => ((n - min) / (max - min)) * 100;
  const style = {
    '--from': `${Math.min(toPercent(origin), toPercent(value))}%`,
    '--to': `${Math.max(toPercent(origin), toPercent(value))}%`,
  } as CSSProperties;

  return (
    <div className="slider-row">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={0.01}
        value={value}
        style={style}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <output htmlFor={id}>{display}</output>
    </div>
  );
}
