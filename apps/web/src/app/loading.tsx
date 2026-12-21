export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Slim branded loader indicator */}
      <div className="mb-6 flex items-center gap-3">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#F5A623]/30 border-t-[#F5A623]" />
        <span className="text-sm font-semibold text-[#52525B]">Yuklanmoqda...</span>
      </div>

      {/* Skeleton Hero */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="h-[380px] animate-pulse rounded-3xl bg-[#111214]/10 lg:col-span-8" />
        <div className="grid gap-4 lg:col-span-4">
          <div className="h-[182px] animate-pulse rounded-3xl bg-[#111214]/10" />
          <div className="h-[182px] animate-pulse rounded-3xl bg-[#111214]/10" />
        </div>
      </div>

      {/* Skeleton Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-[360px] animate-pulse rounded-2xl bg-white/80 border border-[#111214]/5" />
        ))}
      </div>
    </div>
  );
}
