"use client";

import Link from "next/link";
import { useState } from "react";

function LogoMark() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M3 17l5-6 4 4 8-10"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M15 5h5v5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative mx-auto max-w-7xl px-6 py-6 md:px-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <LogoMark />
          <span className="text-xl font-bold text-gray-900">
            Earning<span className="text-emerald-600">Curve</span>
          </span>
        </div>
        <div className="flex items-center gap-10">
          <nav className="hidden items-center gap-10 text-sm font-medium text-gray-600 md:flex">
            <Link href="/how-it-works" className="hover:text-gray-900">How it works</Link>
            <a href="#examples" className="hover:text-gray-900">Examples</a>
          </nav>
          <Link
            href="/"
            className="hidden rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 md:inline-block"
          >
            Get started
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 md:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {menuOpen ? (
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mt-4 flex flex-col gap-1 rounded-xl border border-gray-200 bg-white p-2 text-sm font-medium text-gray-700 shadow-sm md:hidden">
          <Link
            href="/how-it-works"
            onClick={() => setMenuOpen(false)}
            className="rounded-lg px-3 py-2 hover:bg-gray-50"
          >
            How it works
          </Link>
          <a
            href="#examples"
            onClick={() => setMenuOpen(false)}
            className="rounded-lg px-3 py-2 hover:bg-gray-50"
          >
            Examples
          </a>
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="rounded-lg bg-emerald-600 px-3 py-2 text-center font-semibold text-white hover:bg-emerald-700"
          >
            Get started
          </Link>
        </nav>
      )}
    </header>
  );
}
