/**
 * FILE: web/src/components/Skeletons.tsx
 * WHAT: Loading skeleton components for cards, details and pages.
 */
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
    <div className="mx-auto w-full max-w-[1320px] px-5 py-5 sm:px-8 sm:py-6">
      <div className="skeleton h-4 w-52" />
      <div className="skeleton mt-4 h-[300px] w-full lg:h-[420px]" />
      <div className="mt-5 flex gap-2">
        <div className="skeleton h-8 w-24" />
        <div className="skeleton h-8 w-20" />
      </div>
      <div className="mt-4 space-y-3">
        <div className="skeleton h-9 w-3/4" />
        <div className="skeleton h-5 w-1/2" />
      </div>
      <div className="mt-6 grid gap-2 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="skeleton h-20" />
        ))}
      </div>
      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <div className="skeleton h-80 w-full" />
          <div className="skeleton h-40 w-full" />
        </div>
        <div className="skeleton h-96 w-full" />
      </div>
    </div>
  );
}
