import { useState } from 'react';
import type { BookingRequest, EvaluationResponse } from './types';
import { evaluateBooking } from './api';
import BookingForm from './components/BookingForm';
import RiskResult from './components/RiskResult';
import PaymentPage from './components/PaymentPage';
import ShipmentPlaced from './components/ShipmentPlaced';

type Step = 'form' | 'result' | 'payment' | 'placed' | 'blocked';

export default function App() {
  const [step, setStep] = useState<Step>('form');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<BookingRequest | null>(null);
  const [result, setResult] = useState<EvaluationResponse | null>(null);

  async function handleEvaluate(b: BookingRequest) {
    setLoading(true);
    setError(null);
    setBooking(b);
    try {
      const res = await evaluateBooking(b);
      setResult(res);
      setStep('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Evaluation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setStep('form');
    setResult(null);
    setBooking(null);
    setError(null);
  }

  return (
    <div className="app">
      {loading && (
        <div className="loading-overlay" role="status" aria-live="polite">
          <div className="loading-box">
            <div className="spinner" aria-hidden />
            <span className="loading-text">Evaluating booking&hellip;</span>
            <span className="loading-sub">Running real-time fraud checks</span>
          </div>
        </div>
      )}
      <header className="topbar">
        <div className="brand">
          <img src="/UPS_Logo.png" alt="UPS" width={34} height={39} />
          <div>
            <span className="brand-name">FraudShield AI</span>
            <span className="brand-sub">Stop fraud at booking time</span>
          </div>
        </div>
      </header>

      <main className="content">
        {step === 'form' && (
          <BookingForm loading={loading} error={error} onEvaluate={handleEvaluate} />
        )}

        {step === 'result' && result && (
          <RiskResult
            result={result}
            onProceed={() => setStep('payment')}
            onBlock={() => setStep('blocked')}
            onBack={() => setStep('form')}
          />
        )}

        {step === 'payment' && booking && result && (
          <PaymentPage
            amount={booking.declaredValue}
            bookingId={booking.bookingId}
            onSuccess={() => setStep('placed')}
            onCancel={() => setStep('result')}
          />
        )}

        {step === 'placed' && booking && (
          <ShipmentPlaced bookingId={booking.bookingId} onNewBooking={reset} />
        )}

        {step === 'blocked' && result && (
          <div className="card center">
            <div className="blocked-icon" aria-hidden>
              <svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="m4.9 4.9 14.2 14.2" />
              </svg>
            </div>
            <h2>Shipment blocked</h2>
            <p className="muted">
              Booking <strong>{result.bookingId}</strong> was blocked and will not enter
              the UPS network. {result.recommendedAction}
            </p>
            <div className="actions">
              <button className="btn ghost" onClick={() => setStep('result')}>
                Back to result
              </button>
              <button className="btn primary" onClick={reset}>
                Start new booking
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <span>FraudShield AI &middot; Hackathon demo</span>
      </footer>
    </div>
  );
}
