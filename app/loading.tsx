export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#05070f]">
      <div className="text-center">
        <div className="mx-auto h-14 w-14 animate-spin rounded-full border-2 border-cyan-300/30 border-t-cyan-300" />
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.3em] text-cyan-200">Initializing CyberRadar</p>
      </div>
    </div>
  );
}
