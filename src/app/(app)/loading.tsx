/** Shown while a signed-in page loads (sidebar stays): same rhythm as the Bookings layout. */
export default function Loading() {
  const bar = "rounded-full bg-[#eceaf0] animate-pulse";
  return (
    <div className="px-4 pt-6 pb-16 sm:px-8 lg:pt-[33px] lg:pr-10 lg:pl-[34px]" aria-busy="true" aria-label="Loading">
      <div className={`h-7 w-40 ${bar}`} />
      <div className={`mt-3 h-3.5 w-full max-w-[420px] ${bar}`} />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-[23px] xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[110px] rounded-[10px] border border-line bg-white p-3">
            <div className="h-full rounded-[6px] bg-[#f5f5f5]" />
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-[180px] rounded-[14px] border border-line bg-white p-5">
              <div className={`h-4 w-1/3 ${bar}`} />
              <div className={`mt-3 h-3 w-1/2 ${bar}`} />
              <div className={`mt-6 h-3 w-2/3 ${bar}`} />
            </div>
          ))}
        </div>
        <div className="hidden h-[190px] rounded-[16px] bg-ink/90 xl:block" />
      </div>
      <span className="sr-only" role="status">
        Loading…
      </span>
    </div>
  );
}
