type ScrollSignalProps = {
  label?: string;
};

const ScrollSignal = ({ label = "Scroll" }: ScrollSignalProps) => (
  <>
    <style>{`
      .scroll-signal {
        position: fixed;
        right: clamp(1rem, 2vw, 1.75rem);
        top: 50%;
        z-index: 45;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.85rem;
        color: rgba(240,240,244,0.42);
        pointer-events: none;
        transform: translateY(-50%);
      }

      .scroll-signal__label {
        writing-mode: vertical-rl;
        font-size: 0.5rem;
        font-weight: 900;
        letter-spacing: 0.55em;
        line-height: 1;
        text-transform: uppercase;
      }

      .scroll-signal__track {
        position: relative;
        width: 1px;
        height: 5.5rem;
        overflow: hidden;
        background: rgba(240,240,244,0.12);
      }

      .scroll-signal__track::after {
        content: "";
        position: absolute;
        inset: 0;
        height: 45%;
        background: linear-gradient(180deg, transparent, #c9a96e, transparent);
        animation: scrollSignalDrop 1.85s cubic-bezier(0.65, 0, 0.35, 1) infinite;
      }

      .scroll-signal__dot {
        width: 0.38rem;
        height: 0.38rem;
        border-radius: 999px;
        border: 1px solid rgba(201,169,110,0.8);
        animation: scrollSignalPulse 1.85s ease-in-out infinite;
      }

      @keyframes scrollSignalDrop {
        0% { transform: translateY(-110%); opacity: 0; }
        18% { opacity: 1; }
        82% { opacity: 1; }
        100% { transform: translateY(210%); opacity: 0; }
      }

      @keyframes scrollSignalPulse {
        0%, 100% { opacity: 0.35; transform: scale(0.88); }
        45% { opacity: 1; transform: scale(1); }
      }

      @media (max-width: 760px) {
        .scroll-signal {
          right: 1rem;
          top: auto;
          bottom: 1rem;
          transform: none;
          gap: 0.5rem;
        }

        .scroll-signal__label {
          writing-mode: horizontal-tb;
          letter-spacing: 0.35em;
        }

        .scroll-signal__track {
          width: 3.75rem;
          height: 1px;
        }

        .scroll-signal__track::after {
          width: 45%;
          height: 100%;
          background: linear-gradient(90deg, transparent, #c9a96e, transparent);
          animation-name: scrollSignalSlide;
        }
      }

      @keyframes scrollSignalSlide {
        0% { transform: translateX(-110%); opacity: 0; }
        18% { opacity: 1; }
        82% { opacity: 1; }
        100% { transform: translateX(210%); opacity: 0; }
      }

      @media (prefers-reduced-motion: reduce) {
        .scroll-signal__track::after,
        .scroll-signal__dot {
          animation: none;
        }
      }
    `}</style>
    <div className="scroll-signal" aria-hidden="true">
      <span className="scroll-signal__label">{label}</span>
      <span className="scroll-signal__track" />
      <span className="scroll-signal__dot" />
    </div>
  </>
);

export default ScrollSignal;
