export function ListingCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-[4/3] rounded-none" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-5 w-28" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
        <div className="flex gap-2 pt-2">
          <div className="skeleton h-9 flex-1" />
          <div className="skeleton h-9 w-9" />
        </div>
      </div>
    </div>
  );
}

export function ListingGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <ListingCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="container-x py-10">
      <div className="skeleton h-4 w-48" />
      <div className="mt-6 grid gap-3 lg:grid-cols-[1.55fr_1fr]">
        <div className="skeleton aspect-[16/10] rounded-3xl" />
        <div className="grid grid-cols-2 gap-3">
          <div className="skeleton aspect-square rounded-3xl" />
          <div className="skeleton aspect-square rounded-3xl" />
          <div className="skeleton aspect-square rounded-3xl" />
          <div className="skeleton aspect-square rounded-3xl" />
        </div>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        <div className="space-y-4">
          <div className="skeleton h-10 w-3/4" />
          <div className="skeleton h-5 w-1/2" />
          <div className="skeleton h-40 w-full" />
        </div>
        <div className="skeleton h-80 w-full rounded-3xl" />
      </div>
    </div>
  );
}
