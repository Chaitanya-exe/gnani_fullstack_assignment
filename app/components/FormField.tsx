type FormFieldProps = {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  disabled?: boolean;
  autoComplete?: string;
  leftIcon?: React.ReactNode;
};

function FieldIcon({ leftIcon }: { leftIcon?: React.ReactNode }) {
  if (!leftIcon) return null;
  return (
    <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-zinc-500">
      {leftIcon}
    </div>
  );
}

export default function FormField({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  disabled,
  autoComplete,
  leftIcon,
}: FormFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-500">
        {label}
      </label>
      <div className="relative">
        <FieldIcon leftIcon={leftIcon} />
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          className={[
            "w-full rounded-xl border bg-zinc-900 py-3 pl-10 pr-3 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition",
            "focus:border-violet-500/70 focus:ring-4 focus:ring-violet-500/20",
            error ? "border-rose-500/70" : "border-zinc-800 hover:border-zinc-700",
            disabled ? "cursor-not-allowed opacity-50" : "",
          ].join(" ")}
        />
      </div>
      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-400">
          <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
