import type { BookingRequest, EvaluationResponse } from './types';

declare global {
  interface Window {
    __ENV__?: { BACKEND_URL?: string };
  }
}

// Backend URL resolution order:
//  1. Runtime config (window.__ENV__.BACKEND_URL) written by the container at
//     startup from the BACKEND_URL env var — swappable without a rebuild.
//  2. Build-time Vite env var (VITE_BACKEND_URL).
// When neither is set, the UI falls back to a local mock so it runs standalone.
const runtimeUrl =
  typeof window !== 'undefined' ? window.__ENV__?.BACKEND_URL : undefined;
const BACKEND_URL =
  runtimeUrl || (import.meta.env.VITE_BACKEND_URL as string | undefined);

export async function evaluateBooking(
  booking: BookingRequest,
): Promise<EvaluationResponse> {
  if (BACKEND_URL) {
    const res = await fetch(`${BACKEND_URL.replace(/\/$/, '')}/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking),
    });
    if (!res.ok) {
      throw new Error(`Backend returned ${res.status} ${res.statusText}`);
    }
    return (await res.json()) as EvaluationResponse;
  }

  // ---- Mock evaluation (used when no backend is configured) ----
  return mockEvaluate(booking);
}

// A deterministic-ish mock so demos feel realistic without a backend.
async function mockEvaluate(
  booking: BookingRequest,
): Promise<EvaluationResponse> {
  await new Promise((r) => setTimeout(r, 900)); // simulate network latency

  const signals: EvaluationResponse['signals'] = [];
  let score = 10;

  if (booking.destinationCountry &&
      booking.originCountry &&
      booking.destinationCountry !== booking.originCountry) {
    signals.push({ code: 'DEST001', name: 'NEW_DESTINATION', score: 25 });
    score += 25;
  }
  if (['WIRE_TRANSFER', 'CRYPTO'].includes(booking.paymentMethod)) {
    signals.push({ code: 'PAY001', name: 'NEW_PAYMENT_METHOD', score: 20 });
    score += 20;
  }
  if (booking.declaredValue >= 5000) {
    signals.push({ code: 'VAL001', name: 'HIGH_DECLARED_VALUE', score: 22 });
    score += 22;
  }
  if (booking.customerType === 'NEW') {
    signals.push({ code: 'ACC001', name: 'NEW_ACCOUNT', score: 18 });
    score += 18;
  }
  if (booking.packageCount >= 20) {
    signals.push({ code: 'VOL001', name: 'BULK_VOLUME_SPIKE', score: 15 });
    score += 15;
  }

  score = Math.min(score, 99);

  const riskLevel: EvaluationResponse['riskLevel'] =
    score >= 70 ? 'HIGH' : score >= 40 ? 'MEDIUM' : 'LOW';
  const decision: EvaluationResponse['decision'] =
    score >= 70 ? 'BLOCK' : score >= 40 ? 'REVIEW' : 'ALLOW';

  return {
    bookingId: booking.bookingId,
    riskScore: score,
    riskLevel,
    decision,
    confidence: Math.round((0.7 + Math.min(signals.length, 4) * 0.05) * 100) / 100,
    signals,
    explanation:
      signals.length === 0
        ? 'Booking is consistent with the shipper\u2019s established behavior pattern.'
        : 'Shipment significantly deviates from the shipper\u2019s established behavior pattern.',
    recommendedAction:
      decision === 'BLOCK'
        ? 'Hold shipment and perform account validation.'
        : decision === 'REVIEW'
          ? 'Flag for manual review before releasing to the network.'
          : 'Proceed \u2014 no elevated risk detected.',
  };
}
