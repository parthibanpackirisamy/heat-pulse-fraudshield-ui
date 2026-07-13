import { useEffect, useMemo, useState } from 'react';
import type { EvaluationResponse } from '../types';

interface Props {
  result: EvaluationResponse;
  onProceed: () => void;
  onBlock: () => void;
  onBack: () => void;
}

const LEVEL_COLOR: Record<string, string> = {
  low: '#16a34a',
  medium: '#d97706',
  high: '#dc2626',
};

// Count a number up from 0 to `target` once, on mount.
function useCountUp(target: number, duration = 1100) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      setValue(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setValue(target);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

// Reveal `text` one character at a time to mimic live AI generation.
function useTypewriter(text: string, speed = 18, startDelay = 500) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    setCount(0);
    let interval: ReturnType<typeof setInterval>;
    const timer = setTimeout(() => {
      interval = setInterval(() => {
        setCount((c) => {
          if (c >= text.length) {
            clearInterval(interval);
            return c;
          }
          return c + 1;
        });
      }, speed);
    }, startDelay);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [text, speed, startDelay]);
  return { shown: text.slice(0, count), done: count >= text.length };
}

export default function RiskResult({ result, onProceed, onBlock, onBack }: Props) {
  const levelClass = result.riskLevel.toLowerCase(); // low | medium | high
  const color = LEVEL_COLOR[levelClass] ?? '#16a34a';

  const animatedScore = useCountUp(Math.min(result.riskScore, 100));
  const confidencePct = Math.round(result.confidence * 100);
  const animatedConfidence = useCountUp(confidencePct, 1300);
  const { shown: explanation, done: explanationDone } = useTypewriter(result.explanation);

  // Radial gauge geometry
  const R = 52;
  const C = 2 * Math.PI * R;
  const clamped = Math.min(Math.max(result.riskScore, 0), 100);
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setArmed(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const dashOffset = armed ? C - (clamped / 100) * C : C;

  const maxSignal = useMemo(
    () => Math.max(1, ...result.signals.map((s) => s.score)),
    [result.signals],
  );

  return (
    <div className="card result-card">
      <div className="result-head">
        <div>
          <h2>Fraud Evaluation Result</h2>
          <p className="muted">Booking {result.bookingId}</p>
        </div>

        <div className="gauge" style={{ color }}>
          <svg viewBox="0 0 120 120" width="120" height="120">
            <circle className="gauge-track" cx="60" cy="60" r={R} />
            <circle
              className="gauge-arc"
              cx="60"
              cy="60"
              r={R}
              stroke={color}
              strokeDasharray={C}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <div className="gauge-center">
            <span className="gauge-num" style={{ color }}>
              {Math.round(animatedScore)}
            </span>
            <span className="gauge-level">{result.riskLevel} RISK</span>
          </div>
        </div>
      </div>

      <div className="meta-row">
        <div className="meta">
          <span className="meta-label">Decision</span>
          <span className={`pill ${levelClass} pill-pop`}>{result.decision}</span>
        </div>
        <div className="meta confidence-meta">
          <span className="meta-label">Confidence</span>
          <div className="confidence-track">
            <div
              className={`confidence-fill ${levelClass}`}
              style={{ width: `${animatedConfidence}%` }}
            />
          </div>
          <span className="meta-value">{Math.round(animatedConfidence)}%</span>
        </div>
      </div>

      <section className="block gemini-block">
        <h3>
          <span className="gemini-badge" aria-hidden>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M12 2l1.9 5.3L19 9.2l-5.1 1.9L12 16l-1.9-4.9L5 9.2l5.1-1.9L12 2z" />
              <path d="M18.5 14l.9 2.5 2.6.9-2.6.9-.9 2.7-.9-2.7-2.6-.9 2.6-.9.9-2.5z" opacity=".7" />
            </svg>
          </span>
          Why — Gemini explanation
        </h3>
        <p className="gemini-text">
          {explanation}
          {!explanationDone && <span className="caret" aria-hidden />}
        </p>
      </section>

      <section className="block">
        <h3>Recommended Action</h3>
        <p>{result.recommendedAction}</p>
      </section>

      {result.signals.length > 0 && (
        <section className="block">
          <h3>Triggered Signals</h3>
          <ul className="signals">
            {result.signals.map((s, i) => (
              <li
                key={s.code}
                className="signal-row"
                style={{ animationDelay: `${300 + i * 140}ms` }}
              >
                <div className="sig-top">
                  <span className="sig-name">{s.name}</span>
                  <span className="sig-code">{s.code}</span>
                  <span className="sig-score">+{s.score}</span>
                </div>
                <div className="sig-bar">
                  <div
                    className="sig-bar-fill"
                    style={{ width: `${(s.score / maxSignal) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="actions between">
        <button className="btn ghost" onClick={onBack}>
          Back to details
        </button>
        <div className="actions">
          <button className="btn danger" onClick={onBlock}>
            Block shipment
          </button>
          <button className="btn primary" onClick={onProceed}>
            Proceed to payment
          </button>
        </div>
      </div>
    </div>
  );
}
