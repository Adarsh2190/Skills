import React from 'react';

export default function AdminDashboard() {
  return (
    <main className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-12 gap-6">
        <aside className="col-span-3 bg-white/5 p-4 rounded-2xl"> 
          <ul className="space-y-2 text-slate-300">
            <li>Add Bus</li>
            <li>Manage Routes</li>
            <li>View Bookings</li>
            <li>Revenue</li>
          </ul>
        </aside>
        <section className="col-span-9">
          <h1 className="text-2xl text-white mb-4">Admin Dashboard</h1>
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">Total Bookings</div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">Total Revenue</div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">Active Routes</div>
          </div>
        </section>
      </div>
    </main>
  );
}
