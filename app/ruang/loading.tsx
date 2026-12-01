export default function RuangLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="h-9 w-64 animate-pulse rounded-lg bg-[#e2eaf4]" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-48 animate-pulse rounded-xl border border-[#d7e1ef] bg-white"
          />
        ))}
      </div>
    </div>
  );
}
