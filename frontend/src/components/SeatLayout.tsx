import React from 'react';

export default function SeatLayout({
  seats,
  onToggle,
  selectedSeats = [],
  maxSelectable = 6,
}: {
  seats: any[];
  onToggle: (id: number) => void;
  selectedSeats?: number[];
  maxSelectable?: number;
}) {
  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 bg-green-500 rounded-sm inline-block" />
          <span className="text-sm text-gray-600">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 bg-red-500 rounded-sm inline-block" />
          <span className="text-sm text-gray-600">Booked</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 bg-yellow-400 rounded-sm inline-block" />
          <span className="text-sm text-gray-600">Selected</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 md:gap-4">
        {seats.map((seat) => {
          const isSelected = selectedSeats.includes(seat.id);
          const isBooked = seat.isBooked;
          const base = 'w-12 h-12 md:w-14 md:h-14 rounded-lg flex items-center justify-center font-medium transition-transform transform';
          const stateClass = isBooked
            ? 'bg-red-500 text-white cursor-not-allowed'
            : isSelected
            ? 'bg-yellow-400 text-gray-900 scale-105'
            : 'bg-green-500 text-white hover:scale-105';

          return (
            <button
              key={seat.id}
              className={`${base} ${stateClass}`}
              onClick={() => {
                if (isBooked) return;
                if (!isSelected && selectedSeats.length >= maxSelectable) return;
                onToggle(seat.id);
              }}
              disabled={isBooked}
              aria-label={`Seat ${seat.seatNumber}`}
            >
              {seat.isBooked ? 'X' : seat.seatNumber}
            </button>
          );
        })}
      </div>
    </div>
  );
}
