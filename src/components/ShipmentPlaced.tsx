interface Props {
  bookingId: string;
  onNewBooking: () => void;
}

export default function ShipmentPlaced({ bookingId, onNewBooking }: Props) {
  return (
    <div className="card center">
      <div className="success-icon" aria-hidden>
        <svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="m8 12 3 3 5-6" />
        </svg>
      </div>
      <h2>Shipment placed successfully</h2>
      <p className="muted">
        Payment confirmed and booking <strong>{bookingId}</strong> has been released
        into the UPS network.
      </p>
      <div className="actions">
        <button className="btn primary" onClick={onNewBooking}>
          Create another booking
        </button>
      </div>
    </div>
  );
}
