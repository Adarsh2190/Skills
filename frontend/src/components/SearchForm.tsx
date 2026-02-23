import React, { useState } from 'react';

type Props = {
  onSearch?: (params: { source: string; destination: string; date: string }) => void;
};

export default function SearchForm({ onSearch }: Props) {
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch?.({ source, destination, date });
      }}
      className="max-w-7xl mx-auto p-6 bg-white rounded-2xl shadow-xl -mt-20 transform lg:-mt-28 transition-all"
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-sm text-gray-700 font-medium mb-1">From</label>
          <input
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="City or station"
            className="w-full p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-700 font-medium mb-1">To</label>
          <input
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="City or station"
            className="w-full p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-700 font-medium mb-1">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <button
            type="submit"
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium uppercase tracking-wide rounded-xl py-3 px-6 transition-colors disabled:opacity-50"
          >
            Search buses
          </button>
        </div>
      </div>
    </form>
  );
}
