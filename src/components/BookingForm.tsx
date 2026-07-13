import { useMemo, useState } from 'react';
import type { BookingRequest } from '../types';
import {
  generateBookingId,
  generateDeviceFingerprint,
  nowLocalDateTime,
} from '../utils';

interface Props {
  loading: boolean;
  error: string | null;
  onEvaluate: (booking: BookingRequest) => void;
}

const SERVICE_TYPES = [
  'GROUND',
  'NEXT_DAY_AIR',
  '2ND_DAY_AIR',
  '3_DAY_SELECT',
  'INTERNATIONAL',
];

const PAYMENT_METHODS = [
  'CREDIT_CARD',
  'DEBIT_CARD',
  'PAYPAL',
  'ACCOUNT_CREDIT',
  'WIRE_TRANSFER',
  'CRYPTO',
];

const CUSTOMER_TYPES = ['INDIVIDUAL', 'SMALL_BUSINESS', 'ENTERPRISE', 'NEW'];

function initialBooking(bookingId: string): BookingRequest {
  return {
    bookingId,
    shipperId: '',
    originCountry: 'US',
    originZip: '',
    destinationCountry: 'US',
    destinationZip: '',
    weight: 1,
    packageCount: 1,
    declaredValue: 100,
    serviceType: 'GROUND',
    paymentMethod: 'CREDIT_CARD',
    bookingTimestamp: nowLocalDateTime(),
    ipAddress: '',
    deviceFingerprint: generateDeviceFingerprint(),
    accountId: '',
    customerType: 'INDIVIDUAL',
  };
}

export default function BookingForm({ loading, error, onEvaluate }: Props) {
  const firstId = useMemo(() => generateBookingId(), []);
  const [form, setForm] = useState<BookingRequest>(() => initialBooking(firstId));

  function update<K extends keyof BookingRequest>(key: K, value: BookingRequest[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function regenerateId() {
    update('bookingId', generateBookingId());
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onEvaluate(form);
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Shipment Booking Details</h2>
      <p className="muted">
        Enter the shipment details and run a real-time fraud evaluation before the
        package enters the UPS network.
      </p>

      <div className="grid">
        <label className="field readonly">
          <span>
            Booking ID
            <button type="button" className="link" onClick={regenerateId}>
              regenerate
            </button>
          </span>
          <input value={form.bookingId} readOnly />
        </label>

        <label className="field">
          <span>Shipper ID</span>
          <input
            required
            value={form.shipperId}
            onChange={(e) => update('shipperId', e.target.value)}
            placeholder="SHP-10023"
          />
        </label>

        <label className="field">
          <span>Account ID</span>
          <input
            required
            value={form.accountId}
            onChange={(e) => update('accountId', e.target.value)}
            placeholder="ACC-55210"
          />
        </label>

        <label className="field">
          <span>Customer Type</span>
          <select
            value={form.customerType}
            onChange={(e) => update('customerType', e.target.value)}
          >
            {CUSTOMER_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Origin Country</span>
          <input
            required
            value={form.originCountry}
            onChange={(e) => update('originCountry', e.target.value.toUpperCase())}
            placeholder="US"
            maxLength={2}
          />
        </label>

        <label className="field">
          <span>Origin ZIP</span>
          <input
            required
            value={form.originZip}
            onChange={(e) => update('originZip', e.target.value)}
            placeholder="30301"
          />
        </label>

        <label className="field">
          <span>Destination Country</span>
          <input
            required
            value={form.destinationCountry}
            onChange={(e) => update('destinationCountry', e.target.value.toUpperCase())}
            placeholder="US"
            maxLength={2}
          />
        </label>

        <label className="field">
          <span>Destination ZIP</span>
          <input
            required
            value={form.destinationZip}
            onChange={(e) => update('destinationZip', e.target.value)}
            placeholder="10001"
          />
        </label>

        <label className="field">
          <span>Weight (kg)</span>
          <input
            type="number"
            min={0}
            step="0.1"
            required
            value={form.weight}
            onChange={(e) => update('weight', Number(e.target.value))}
          />
        </label>

        <label className="field">
          <span>Package Count</span>
          <input
            type="number"
            min={1}
            step="1"
            required
            value={form.packageCount}
            onChange={(e) => update('packageCount', Number(e.target.value))}
          />
        </label>

        <label className="field">
          <span>Declared Value (USD)</span>
          <input
            type="number"
            min={0}
            step="1"
            required
            value={form.declaredValue}
            onChange={(e) => update('declaredValue', Number(e.target.value))}
          />
        </label>

        <label className="field">
          <span>Service Type</span>
          <select
            value={form.serviceType}
            onChange={(e) => update('serviceType', e.target.value)}
          >
            {SERVICE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Payment Method</span>
          <select
            value={form.paymentMethod}
            onChange={(e) => update('paymentMethod', e.target.value)}
          >
            {PAYMENT_METHODS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Booking Timestamp</span>
          <input
            type="datetime-local"
            required
            value={form.bookingTimestamp}
            onChange={(e) => update('bookingTimestamp', e.target.value)}
          />
        </label>

        <label className="field">
          <span>IP Address</span>
          <input
            required
            value={form.ipAddress}
            onChange={(e) => update('ipAddress', e.target.value)}
            placeholder="203.0.113.42"
          />
        </label>

        <label className="field">
          <span>Device Fingerprint</span>
          <input
            required
            value={form.deviceFingerprint}
            onChange={(e) => update('deviceFingerprint', e.target.value)}
          />
        </label>
      </div>

      {error && <div className="alert error">{error}</div>}

      <div className="actions">
        <button type="submit" className="btn primary" disabled={loading}>
          {loading ? 'Evaluating\u2026' : 'Evaluate'}
        </button>
      </div>
    </form>
  );
}
