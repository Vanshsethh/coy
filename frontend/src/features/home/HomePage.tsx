export function HomePage() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="max-w-sm space-y-3">
        <div className="mx-auto h-11 w-11 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center">
          <span className="font-display font-bold text-lg text-rose-500">c</span>
        </div>
        <h1 className="font-display text-xl font-semibold text-zinc-900">Home</h1>
        <p className="text-sm text-zinc-500">Your Coy experience starts here.</p>
      </div>
    </div>
  );
}

