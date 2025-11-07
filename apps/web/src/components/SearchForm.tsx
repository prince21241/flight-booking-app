import { useForm } from 'react-hook-form';
import { useLazyQuery } from '@apollo/client';
import { SEARCH_FLIGHTS } from '../graphql';

export type SearchInputs = { origin: string; dest: string; date: string };

type Props = {
  onResults: (flights: any[]) => void;
};

export default function SearchForm({ onResults }: Props) {
  const { register, handleSubmit } = useForm<SearchInputs>({
    defaultValues: { origin: 'RDU', dest: 'JFK', date: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10) }
  });
  const [runSearch, { loading, error }] = useLazyQuery(SEARCH_FLIGHTS, {
    fetchPolicy: 'network-only',
    onCompleted: (data) => onResults(data?.searchFlights ?? [])
  });

  const onSubmit = (values: SearchInputs) => {
    runSearch({ variables: { originCode: values.origin.toUpperCase(), destinationCode: values.dest.toUpperCase(), date: values.date } });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input className="input" placeholder="Origin IATA (e.g., RDU)" {...register('origin', { required: true })} />
        <input className="input" placeholder="Destination IATA (e.g., JFK)" {...register('dest', { required: true })} />
        <input className="input" type="date" {...register('date', { required: true })} />
      </div>
      <button type="submit" className="btn">Search</button>
      {loading && <p>Searching…</p>}
      {error && <p className="text-red-600">{error.message}</p>}
    </form>
  );
}
