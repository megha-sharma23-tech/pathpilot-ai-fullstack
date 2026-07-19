export default function LoadingSpinner({ label = "Loading...", fullScreen = false }) {
  const wrapperClass = fullScreen
    ? "min-h-[60vh] flex flex-col items-center justify-center gap-4"
    : "flex flex-col items-center justify-center gap-3 py-10";

  return (
    <div className={wrapperClass}>
      <div className="w-10 h-10 rounded-full border-4 border-navy/10 dark:border-cream/15 border-t-gold animate-spin" />
      <p className="text-sm text-slate-custom dark:text-slate-darkmode">{label}</p>
    </div>
  );
}
