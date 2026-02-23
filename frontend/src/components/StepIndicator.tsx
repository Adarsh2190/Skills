import React from 'react';

export default function StepIndicator({ step = 1 }: { step?: number }) {
  const steps = ['Search', 'Seats', 'Details', 'Payment'];
  return (
    <div className="flex items-center gap-6">
      {steps.map((label, idx) => {
        const active = idx + 1 <= step;
        return (
          <div key={label} className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold ${active ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'}`}>{idx + 1}</div>
            <div className={`text-sm ${active ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}>{label}</div>
          </div>
        );
      })}
    </div>
  );
}
