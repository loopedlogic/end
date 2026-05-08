export const AmbientBackground = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#060816]">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(34,211,238,0.16),transparent_34%),radial-gradient(circle_at_84%_8%,rgba(139,92,246,0.16),transparent_30%),linear-gradient(180deg,#060816_0%,#080b18_45%,#050711_100%)]" />
    <div className="starscape absolute inset-0 opacity-55" />
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />
  </div>
);
