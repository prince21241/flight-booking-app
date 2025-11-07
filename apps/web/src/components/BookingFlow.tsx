import { useMemo, useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_SEATS, CREATE_PASSENGERS, CREATE_BOOKING } from '../graphql';

function groupSeats(seats: any[]) {
  const byRow: Record<string, any[]> = {};
  for (const s of seats) {
    const row = String(parseInt(String(s.seatNo).replace(/[^0-9]/g, ''), 10));
    if (!byRow[row]) byRow[row] = [];
    byRow[row].push(s);
  }
  const rows = Object.entries(byRow)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([row, seats]) => ({ row, seats: seats.sort((a: any, b: any) => a.seatNo.localeCompare(b.seatNo)) }));
  return rows;
}

type Props = {
  flight: any | null;
};

export default function BookingFlow({ flight }: Props) {
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [passenger, setPassenger] = useState({ firstName: 'Demo', lastName: 'User', email: 'demo@example.com', phone: '' });

  const { data, loading, error, refetch } = useQuery(GET_SEATS, { skip: !flight?.id, variables: { flightId: flight?.id } });

  const [createPassengers] = useMutation(CREATE_PASSENGERS);
  const [createBooking] = useMutation(CREATE_BOOKING);

  const seats = data?.flight?.seats ?? [];
  const baseFare = data?.flight?.baseFare ?? 0;
  const rows = useMemo(() => groupSeats(seats), [seats]);

  const toggleSeat = (seat: any) => {
    if (seat.isBooked) return;
    setSelectedSeatIds((prev) => (prev.includes(seat.id) ? prev.filter((id) => id !== seat.id) : [...prev, seat.id]));
  };

  const selectedSeats = seats.filter((s: any) => selectedSeatIds.includes(s.id));
  const total = selectedSeats.reduce((acc: number, s: any) => acc + baseFare + (s.priceAdjustment || 0), 0);

  const checkout = async () => {
    if (!flight?.id || selectedSeatIds.length === 0) return alert('Select at least one seat');
    try {
      const paxRes = await createPassengers({ variables: { data: [{ ...passenger }] } });
      const passengerIds = paxRes.data.createPassengers.map((p: any) => p.id);

      // Stripe placeholder: here we'd create a PaymentIntent and confirm it.
      // Skipped for MVP.

      const bookingRes = await createBooking({ variables: { flightId: flight.id, passengerIds, seatIds: selectedSeatIds } });
      const pnr = bookingRes.data.createBookingWithSeats.pnr;
      alert(`Booking created. PNR: ${pnr}`);
      setSelectedSeatIds([]);
      await refetch();
    } catch (e: any) {
      alert(e.message || 'Failed to create booking');
    }
  };

  if (!flight) return null;

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-2">Seat Selection</h3>
      {loading && <p>Loading seats…</p>}
      {error && <p className="text-red-600">{error.message}</p>}
      <div className="grid gap-2">
        {rows.map(({ row, seats }) => (
          <div key={row} className="flex gap-2 items-center">
            <div className="w-10 text-right text-sm text-gray-600">{row}</div>
            <div className="flex gap-2">
              {seats.map((s: any) => {
                const picked = selectedSeatIds.includes(s.id);
                const disabled = s.isBooked;
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleSeat(s)}
                    disabled={disabled}
                    className={`px-3 py-2 rounded border ${disabled ? 'bg-gray-200 text-gray-500' : picked ? 'bg-green-600 text-white' : 'bg-white hover:bg-blue-50'}`}
                    title={`Adj: $${(s.priceAdjustment || 0).toFixed(2)}`}
                  >
                    {s.seatNo}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        <div className="text-sm text-gray-700">Selected seats: {selectedSeats.map((s: any) => s.seatNo).join(', ') || 'None'}</div>
        <div className="font-medium">Total: ${total.toFixed(2)} USD</div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <input className="input" placeholder="First name" value={passenger.firstName} onChange={(e) => setPassenger({ ...passenger, firstName: e.target.value })} />
          <input className="input" placeholder="Last name" value={passenger.lastName} onChange={(e) => setPassenger({ ...passenger, lastName: e.target.value })} />
          <input className="input" placeholder="Email" value={passenger.email} onChange={(e) => setPassenger({ ...passenger, email: e.target.value })} />
          <input className="input" placeholder="Phone" value={passenger.phone} onChange={(e) => setPassenger({ ...passenger, phone: e.target.value })} />
        </div>
        <button className="btn" onClick={checkout} disabled={selectedSeatIds.length === 0}>Checkout</button>
      </div>
    </div>
  );
}
