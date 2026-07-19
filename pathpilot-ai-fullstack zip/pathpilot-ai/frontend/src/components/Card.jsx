export default function Card({ icon: Icon, title, children, className = "" }) {
  return (
    <div className={`bg-white dark:bg-surface-dark rounded-2xl p-6 card-shadow border border-navy/5 dark:border-cream/10 ${className}`}>
      {(Icon || title) && (
        <div className="flex items-center gap-3 mb-3">
          {Icon && (
            <div className="w-9 h-9 rounded-full bg-gold/15 flex items-center justify-center shrink-0">
              <Icon className="w-[18px] h-[18px] text-gold-dark" size={18} />
            </div>
          )}
          {title && <h3 className="font-display font-semibold text-navy dark:text-cream">{title}</h3>}
        </div>
      )}
      <div className="text-sm text-navy/80 dark:text-cream/75 leading-relaxed">{children}</div>
    </div>
  );
}
