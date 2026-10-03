import Link from "next/link";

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
  return (
    <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10">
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
          <a href="#privacy" className="hover:text-gray-900">Privacy</a>
        </nav>
        <a
          href="#get-started"
          className="rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Get started
        </a>
      </div>
    </header>
  );
}
