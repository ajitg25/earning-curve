export function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-5 md:px-10">
      <div className="flex items-center gap-2">
        <span className="text-2xl">📈</span>
        <span className="text-xl font-bold text-gray-900">
          Earning<span className="text-emerald-600">Curve</span>
        </span>
      </div>
      <nav className="hidden items-center gap-8 text-sm font-medium text-gray-600 md:flex">
        <a href="#how-it-works">How it works</a>
        <a href="#examples">Examples</a>
        <a href="#privacy">Privacy</a>
      </nav>
      <a
        href="#get-started"
        className="rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
      >
        Get started
      </a>
    </header>
  );
}
