export default function LoadingSpinner({ label = "Memuat data…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-stone-600">
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-w4v-primary border-t-transparent"
        aria-hidden
      />
      <p className="text-sm">{label}</p>
    </div>
  );
}
