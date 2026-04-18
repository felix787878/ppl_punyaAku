const skillStyles = {
  petani: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200",
  pembersih: "bg-red-100 text-red-800 ring-1 ring-red-200",
  pengrajin: "bg-amber-100 text-amber-900 ring-1 ring-amber-200",
};

export function SkillBadge({ skill }) {
  const key = skill?.toLowerCase?.() || "";
  const cls = skillStyles[key] || "bg-stone-100 text-stone-700 ring-1 ring-stone-200";
  const label =
    key === "petani" ? "Petani" : key === "pembersih" ? "Pembersih" : key === "pengrajin" ? "Pengrajin" : skill;
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>;
}

const statusStyles = {
  aktif: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200",
  selesai: "bg-stone-100 text-stone-700 ring-1 ring-stone-200",
  pending: "bg-amber-100 text-amber-900 ring-1 ring-amber-200",
  rejected: "bg-red-100 text-red-800 ring-1 ring-red-200",
  paid: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200",
  open: "bg-amber-100 text-amber-900 ring-1 ring-amber-200",
  resolved: "bg-stone-100 text-stone-600 ring-1 ring-stone-200",
};

export function StatusBadge({ status }) {
  const key = status?.toLowerCase?.() || "";
  const cls = statusStyles[key] || "bg-stone-100 text-stone-700 ring-1 ring-stone-200";
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${cls}`}>{status}</span>;
}

export function ProgramTypeBadge({ type }) {
  const t = (type || "").toLowerCase();
  const map = {
    kebersihan: { label: "Kebersihan", className: skillStyles.pembersih },
    pertanian: { label: "Pertanian", className: skillStyles.petani },
    kerajinan: { label: "Kerajinan", className: skillStyles.pengrajin },
  };
  const m = map[t] || { label: type, className: "bg-stone-100 text-stone-700 ring-1 ring-stone-200" };
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${m.className}`}>{m.label}</span>;
}
