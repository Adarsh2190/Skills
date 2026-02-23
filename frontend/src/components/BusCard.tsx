import React from 'react';
import { Link } from 'react-router-dom';

export default function BusCard({ bus }: { bus: any }) {
  return (
    <article className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-transform duration-300 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-start gap-4 w-full md:w-2/3">
        <div className="w-14 h-14 rounded-lg bg-gray-50 flex items-center justify-center text-sm font-semibold text-gray-700">{bus?.busNumber ?? 'BUS'}</div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="text-lg font-semibold text-gray-900">{bus?.route?.source ?? 'City A'}</div>
            <div className="text-sm text-gray-400">→</div>
            <div className="text-lg font-semibold text-gray-900">{bus?.route?.destination ?? 'City B'}</div>
          </div>
          <div className="mt-1 text-sm text-gray-500">{bus?.departureTime ? new Date(bus.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '09:00'} • {bus?.duration ?? '6h'}</div>
          <div className="mt-2 text-sm text-gray-500">{bus?.operatorName ?? 'Operator'}</div>
        </div>
      </div>

      <div className="flex flex-col items-end w-full md:w-auto">
        <div className="text-blue-600 font-semibold text-2xl">₹{bus?.price ?? '0'}</div>
        <div className="mt-3">
          <Link to={`/buses/${bus?.id ?? ''}`} className="inline-flex items-center bg-orange-500 hover:bg-orange-600 text-white rounded-xl px-4 py-2 font-medium transition-transform">View seats</Link>
        </div>
      </div>
    </article>
  );
}
