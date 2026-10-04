const STEPS = [
  {
    title: "Enter the year and income",
    body: "Income is entered in thousands: type 600 for ₹6,00,000.",
  },
  {
    title: "Pick a reason",
    body: "Starting point, same company, promotion, or switched company: pick whichever fits that year.",
  },
  {
    title: "Watch your curve update",
    body: "Your relative earnings growth updates live as you edit your timeline.",
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto w-full max-w-7xl px-6 md:px-10">
      <h2 className="mb-6 text-2xl font-bold text-gray-900">How it works</h2>
      <div className="flex flex-col gap-5">
        {STEPS.map((step, i) => (
          <div key={step.title} className="flex items-start gap-5 rounded-xl bg-white p-6 shadow-sm">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-base font-semibold text-emerald-700">
              {i + 1}
            </span>
            <div>
              <p className="text-base font-semibold text-gray-900">{step.title}</p>
              <p className="mt-1 text-sm text-gray-600">{step.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
