export default function Logo({ variant = "light" }) {
  const isFooter = variant === "footer";
  return (
    <div className="flex items-center gap-2.5">
      <span className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 shadow-md"
        style={{ background: "linear-gradient(135deg, #F4C878, #C7872A)" }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M4 12.5L20 4L14 20L11 13L4 12.5Z" fill="#161A33" />
        </svg>
      </span>
      <span className="flex items-baseline gap-1.5">
        <span className={`font-display font-bold text-[17px] tracking-tight ${isFooter ? "text-cream" : "text-navy dark:text-cream"}`}>
          PathPilot
        </span>
        <span className={`text-[10px] font-extrabold tracking-wide px-1.5 py-0.5 rounded-md ${isFooter ? "bg-gold text-navy" : "bg-navy text-gold-light dark:bg-gold dark:text-navy"}`}>
          AI
        </span>
      </span>
    </div>
  );
}
