import React from 'react';

export default function BookingSummary({ seats = [], total = 0 }: { seats?: string[]; total?: number }) {
  return (
    <aside className="bg-white rounded-2xl shadow-md p-6 w-full">
      <h3 className="text-gray-900 font-semibold mb-2">Booking Summary</h3>
      <div className="text-sm text-gray-600">Seats</div>
      <div className="mt-2 text-gray-800">{seats.length ? seats.join(', ') : '—'}</div>

      <div className="mt-4 border-t pt-4">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Fare</span>
          <span>₹{total.toFixed(2)}</span>
        </div>
        <div className="mt-3 text-xl font-semibold text-gray-900">Total: ₹{total.toFixed(2)}</div>
        <button className="mt-4 w-full bg-orange-500 hover:bg-orange-600 text-white font-medium uppercase tracking-wide rounded-xl py-3">Proceed to pay</button>
      </div>
    </aside>
  );
}
