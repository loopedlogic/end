import { motion } from 'framer-motion';

export const Card = ({ children, className = '', as = 'section', ...props }) => {
  const Component = motion[as] || motion.section;
  return (
    <Component
      className={`group relative rounded-2xl border border-white/10 bg-slate-950/72 shadow-[0_24px_80px_rgba(0,0,0,0.32)] backdrop-blur-xl transition duration-300 hover:border-cyan-300/20 hover:shadow-[0_28px_110px_rgba(34,211,238,0.10)] ${className}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32 }}
      {...props}
    >
      {children}
    </Component>
  );
};

export const Button = ({ children, className = '', variant = 'primary', ...props }) => {
  const styles =
    variant === 'secondary'
      ? 'border border-white/10 bg-white/[0.04] text-slate-200 hover:border-cyan-300/30 hover:bg-cyan-300/10'
      : 'border border-cyan-200/20 bg-cyan-300 text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.20)] hover:bg-cyan-200 hover:shadow-[0_0_44px_rgba(34,211,238,0.34)]';

  return (
    <button
      className={`inline-flex min-h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold transition duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-60 ${styles} ${className}`}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
};

export const Skeleton = ({ className = '' }) => <div className={`skeleton rounded-md ${className}`} aria-hidden="true" />;

export const RetryState = ({ title, message, onRetry }) => (
  <div className="rounded-xl border border-dashed border-amber-300/30 bg-amber-300/10 p-5 text-sm">
    <p className="font-semibold text-amber-100">{title}</p>
    <p className="mt-1 text-amber-100/70">{message}</p>
    {onRetry ? (
      <Button className="mt-4" variant="secondary" onClick={onRetry}>
        Retry
      </Button>
    ) : null}
  </div>
);
