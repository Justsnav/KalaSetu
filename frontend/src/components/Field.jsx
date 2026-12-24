import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/** Labelled input, select or textarea in either surface tone. */
export const Field = ({
  label,
  hint,
  tone = "dark",
  as: Control = "input",
  icon: Icon,
  trailing,
  className = "",
  required,
  ...props
}) => {
  const id = useId();
  const dark = tone === "dark";

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={`mb-2 block font-mono text-xs uppercase ${dark ? "text-dust" : "text-stone"}`}
      >
        {label}
        {required && <span className={dark ? "text-gold" : "text-clay"}> *</span>}
      </label>
      <div className="relative">
        {Icon && (
          <Icon size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ash" />
        )}
        <Control
          id={id}
          required={required}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`${dark ? "field-dark" : "field-light"} ${Icon ? "pl-11" : ""} ${trailing ? "pr-12" : ""} ${
            Control === "textarea" ? "resize-y leading-6" : ""
          }`}
          {...props}
        />
        {trailing}
      </div>
      {hint && (
        <p id={`${id}-hint`} className={`mt-1.5 text-xs ${dark ? "text-ash" : "text-stone"}`}>
          {hint}
        </p>
      )}
    </div>
  );
};

export const PasswordField = (props) => {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <Field
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-ash transition hover:text-gold"
        >
          <Icon size={17} />
        </button>
      }
    />
  );
};
