export function AdditionalIncomeSection() {
  return (
    <div>
      <h2 className="text-sm font-semibold text-gray-900">
        Additional income <span className="font-normal text-gray-400">(Optional)</span>
      </h2>
      <p className="mb-2 text-xs text-gray-500">Add any other significant income streams.</p>
      <button
        type="button"
        disabled
        title="Coming soon"
        className="w-full cursor-not-allowed rounded-lg border border-dashed border-gray-300 py-2 text-sm font-medium text-gray-400"
      >
        + Add additional income
      </button>
    </div>
  );
}
