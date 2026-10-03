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
    <section className="mx-auto w-full max-w-2xl px-6 md:px-10">
      <h2 className="mb-6 text-2xl font-bold text-gray-900">How it works</h2>
      <div className="flex flex-col gap-5">
        {STEPS.map((step, i) => (
          <div key={step.title} className="flex gap-4 rounded-xl bg-white p-5 shadow-sm">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
              {i + 1}
            </span>
            <div>
              <p className="text-sm font-semibold text-gray-900">{step.title}</p>
              <p className="mt-1 text-sm text-gray-500">{step.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
