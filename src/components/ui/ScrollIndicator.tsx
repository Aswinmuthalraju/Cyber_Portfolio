interface ScrollIndicatorProps {
  visible: boolean
}

export default function ScrollIndicator({ visible }: ScrollIndicatorProps) {
  return (
    <div
      // Wide viewports only. On a narrow or portrait one the hero copy is pushed down into a
      // full-height stack (see Hero's pt-[30vh]) and this hint lands on top of the stat strip. It
      // is decorative — a phone user does not need to be told that a page scrolls.
      className="pointer-events-none absolute bottom-10 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 transition-opacity duration-500 wide:flex"
      style={{ opacity: visible ? 1 : 0 }}
      aria-hidden={!visible}
    >
      <span
        className="font-display text-[10px] tracking-[0.3em] uppercase"
        style={{ color: 'var(--text-meta)' }}
      >
        Scroll
      </span>
      <div className="relative h-10 w-px overflow-hidden bg-white/10">
        <div
          className="absolute left-0 top-0 h-2.5 w-px bg-accent-cyan"
          style={{ animation: 'scroll-indicator-travel 1.8s ease-in-out infinite' }}
        />
      </div>
      <style>{`
        @keyframes scroll-indicator-travel {
          0% { transform: translateY(-10px); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateY(40px); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
