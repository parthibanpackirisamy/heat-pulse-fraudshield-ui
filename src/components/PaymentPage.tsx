import { useState } from 'react';

interface Props {
  amount: number;
  bookingId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

// Hardcoded demo payment page. Payment always succeeds.
export default function PaymentPage({ amount, bookingId, onSuccess, onCancel }: Props) {
  const [processing, setProcessing] = useState(false);

  function pay(e: React.FormEvent) {
    e.preventDefault();
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onSuccess();
    }, 1200);
  }

  return (
    <form className="card" onSubmit={pay}>
      <h2>Payment</h2>
      <p className="muted">Booking {bookingId}</p>

      <div className="pay-amount">
        <span>Amount due</span>
        <strong>${amount.toFixed(2)}</strong>
      </div>

      <div className="grid">
        <label className="field span-2">
          <span>Cardholder Name</span>
          <input defaultValue="Demo User" required />
        </label>
        <label className="field span-2">
          <span>Card Number</span>
          <input defaultValue="4111 1111 1111 1111" required />
        </label>
        <label className="field">
          <span>Expiry</span>
          <input defaultValue="12/29" required />
        </label>
        <label className="field">
          <span>CVV</span>
          <input defaultValue="123" required />
        </label>
      </div>

      <p className="muted small">
        Demo environment &mdash; no real payment is processed. This transaction will
        always succeed.
      </p>

      <div className="actions between">
        <button type="button" className="btn ghost" onClick={onCancel} disabled={processing}>
          Cancel
        </button>
        <button type="submit" className="btn primary" disabled={processing}>
          {processing ? 'Processing\u2026' : `Pay $${amount.toFixed(2)}`}
        </button>
      </div>
    </form>
  );
}
