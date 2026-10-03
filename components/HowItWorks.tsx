const STEPS = [
  {
    title: "Enter the year and income",
    body: "Income is entered in thousands — type 600 for ₹6,00,000.",
  },
  {
    title: "Pick a reason",
    body: "Starting point, same company, promotion, or switched company — pick whichever fits that year.",
  },
  {
    title: "Generate your curve",
    body: "Click \"Generate my curve\" to see your relative earnings growth.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-7xl px-6 pb-16 md:px-10">
      <h2 className="mb-6 text-2xl font-bold text-gray-900">How it works</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <div key={step.title} className="rounded-xl bg-white p-5 shadow-sm">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
              {i + 1}
            </span>
            <p className="mt-3 text-sm font-semibold text-gray-900">{step.title}</p>
            <p className="mt-1 text-sm text-gray-500">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
