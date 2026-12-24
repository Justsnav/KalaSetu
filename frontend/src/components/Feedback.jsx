import { AlertCircle, CheckCircle, RefreshCw } from "lucide-react";

export const Spinner = ({ className = "h-4 w-4 border-current/25 border-t-current" }) => (
  <span className={`inline-block animate-spin rounded-full border-2 ${className}`} />
);

export const Loader = ({ tone = "light", children = "Loading..." }) => (
  <div role="status" className="flex min-h-[50vh] flex-col items-center justify-center">
    <Spinner
      className={`h-9 w-9 ${tone === "dark" ? "border-gold/20 border-t-gold" : "border-clay/20 border-t-clay"}`}
    />
    <p className={`mt-4 font-mono text-sm ${tone === "dark" ? "text-ash" : "text-stone"}`}>{children}</p>
  </div>
);

export const Alert = ({ type = "error", tone = "dark", className = "", children }) => {
  if (!children) return null;
  const Icon = type === "error" ? AlertCircle : CheckCircle;
  const styles = {
    "error-dark": "border-red-500/20 bg-red-500/10 text-red-300",
    "error-light": "border-red-200 bg-red-50 text-red-800",
    "success-dark": "border-green-500/20 bg-green-500/10 text-green-300",
  }[`${type}-${tone}`];

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`flex items-center gap-3 rounded-xl border p-4 text-sm ${styles} ${className}`}
    >
      <Icon size={18} className="shrink-0" />
      <span>{children}</span>
    </div>
  );
};

/** Centred message used for empty lists, failed loads and missing pages. */
export const EmptyState = ({ icon: Icon, title, tone = "light", as: Heading = "h2", action, children }) => {
  const dark = tone === "dark";
  return (
    <div
      className={`rounded-[28px] border-[1.5px] border-dashed px-5 py-20 text-center ${
        dark ? "border-gold/40" : "border-ink/50 bg-white"
      }`}
    >
      <div
        className={`mx-auto flex h-18 w-18 items-center justify-center rounded-full ${
          dark ? "bg-gold/10 text-gold" : "bg-paper text-clay"
        }`}
      >
        <Icon size={30} />
      </div>
      <Heading className={`mt-6 font-display text-4xl md:text-5xl ${dark ? "text-cream" : "text-bark"}`}>
        {title}
      </Heading>
      <p className={`mx-auto mt-2 max-w-md text-sm leading-relaxed ${dark ? "text-ash" : "text-stone"}`}>
        {children}
      </p>
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
};

export const ErrorState = ({ message, onRetry, tone = "light" }) => (
  <EmptyState
    icon={AlertCircle}
    tone={tone}
    title="We couldn't load this"
    action={
      <button onClick={onRetry} className={`btn ${tone === "dark" ? "btn-gold" : "btn-ink"}`}>
        <RefreshCw size={15} /> Try Again
      </button>
    }
  >
    {message}
  </EmptyState>
);
