import { useState } from 'react';
import SearchForm from './components/SearchForm';
import ResultsList from './components/ResultsList';
import BookingFlow from './components/BookingFlow';

export default function App() {
  const [flights, setFlights] = useState<any[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<any | null>(null);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-5xl px-4 py-4">
          <h1 className="text-2xl font-bold">Flight Booker</h1>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="rounded bg-white p-4 shadow">
          <SearchForm onResults={(r) => { setFlights(r); setSelectedFlight(null); }} />
          <ResultsList flights={flights} selectedFlightId={selectedFlight?.id} onSelect={(f) => setSelectedFlight(f)} />
          {selectedFlight && (
            <div className="mt-6 border-t pt-4">
              <div className="mb-2 text-sm text-gray-700">Selected Flight: {selectedFlight.flightNo} — {selectedFlight.origin?.code} → {selectedFlight.destination?.code}</div>
              <BookingFlow flight={selectedFlight} />
            </div>
          )}
        </div>
      </main>

      <footer className="border-t bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6 text-center text-sm text-gray-600">
          Made by Prince Raval
        </div>
      </footer>
    </div>
  );
}
