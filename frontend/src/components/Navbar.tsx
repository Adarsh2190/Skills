import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/50 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500 font-semibold text-white">
              🚌
            </div>
            <span className="font-bold text-gray-900">BusHub</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 md:flex">
            <Link to="/" className="text-sm font-medium text-gray-700 hover:text-orange-500">
              Home
            </Link>
            <Link to="/search" className="text-sm font-medium text-gray-700 hover:text-orange-500">
              Search Buses
            </Link>
            <Link to="/dashboard" className="text-sm font-medium text-gray-700 hover:text-orange-500">
              My Bookings
            </Link>
          </nav>

          {/* Desktop CTA */}
          <div className="hidden items-center gap-4 md:flex">
            <Link
              to="/login"
              className="text-sm font-medium text-gray-700 hover:text-orange-500"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Register
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="rounded-lg p-2 md:hidden"
            aria-label="Toggle menu"
            onClick={() => setOpen((s) => !s)}
          >
            <svg className="h-6 w-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                d={open ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
              />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {open && (
          <div className="border-t border-gray-200 bg-white/50 backdrop-blur-sm md:hidden">
            <div className="space-y-1 px-4 py-3">
              <Link to="/" className="block px-3 py-2 text-gray-700 hover:text-orange-500">
                Home
              </Link>
              <Link to="/search" className="block px-3 py-2 text-gray-700 hover:text-orange-500">
                Search Buses
              </Link>
              <Link to="/dashboard" className="block px-3 py-2 text-gray-700 hover:text-orange-500">
                My Bookings
              </Link>
              <div className="border-t border-gray-200 pt-3">
                <Link to="/login" className="block px-3 py-2 text-gray-700 hover:text-orange-500">
                  Sign in
                </Link>
                <Link to="/register" className="block px-3 py-2 text-orange-500 font-semibold hover:text-orange-600">
                  Register
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
