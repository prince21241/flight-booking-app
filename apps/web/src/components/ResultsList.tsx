type Props = {
  flights: any[];
  selectedFlightId?: string | null;
  onSelect: (flight: any) => void;
};

export default function ResultsList({ flights, selectedFlightId, onSelect }: Props) {
  if (!flights?.length) return null;
  return (
    <div className="mt-4 space-y-2">
      <h3 className="text-lg font-semibold">Results</h3>
      <ul className="space-y-2">
        {flights.map((f) => (
          <li key={f.id} className="rounded border p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{f.flightNo} — {f.origin?.code} → {f.destination?.code}</div>
              <div className="text-sm text-gray-600">Departs {new Date(f.departureTime).toLocaleString()} | Base ${f.baseFare?.toFixed?.(2)}</div>
            </div>
            <button className="btn" disabled={selectedFlightId === f.id} onClick={() => onSelect(f)}>
              {selectedFlightId === f.id ? 'Selected' : 'Select'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
