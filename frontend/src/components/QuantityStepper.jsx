import { Minus, Plus } from "lucide-react";

const buttonClass =
  "flex h-10 w-10 items-center justify-center rounded-lg text-stone transition hover:bg-white hover:text-bark disabled:cursor-not-allowed disabled:opacity-30";

const QuantityStepper = ({ value, max, onChange, label }) => (
  <div role="group" aria-label={label} className="flex items-center rounded-xl border border-line bg-paper p-1">
    <button
      type="button"
      aria-label="Decrease quantity"
      disabled={value <= 1}
      onClick={() => onChange(value - 1)}
      className={buttonClass}
    >
      <Minus size={15} />
    </button>
    <span aria-live="polite" className="w-9 text-center text-sm font-semibold tabular-nums text-bark">
      {value}
    </span>
    <button
      type="button"
      aria-label="Increase quantity"
      disabled={value >= max}
      onClick={() => onChange(value + 1)}
      className={buttonClass}
    >
      <Plus size={15} />
    </button>
  </div>
);

export default QuantityStepper;
