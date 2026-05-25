export default function Loading() {
  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-2">
          <span className="w-3 h-3 rounded-full bg-gold animate-[pulse-soft_1.4s_ease-in-out_infinite]" />
          <span className="w-3 h-3 rounded-full bg-gold animate-[pulse-soft_1.4s_ease-in-out_0.2s_infinite]" />
          <span className="w-3 h-3 rounded-full bg-gold animate-[pulse-soft_1.4s_ease-in-out_0.4s_infinite]" />
        </div>
        <p className="text-charcoal/60 text-sm font-medium">Loading...</p>
      </div>
    </div>
  );
}
