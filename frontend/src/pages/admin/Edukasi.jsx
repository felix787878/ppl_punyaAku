import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import client from "../../api/client.js";
import LoadingSpinner from "../../components/ui/LoadingSpinner.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const categories = [
  { id: "all", label: "Semua" },
  { id: "menanam", label: "Menanam" },
  { id: "sampah", label: "Sampah" },
  { id: "kerajinan", label: "Kerajinan" },
];

export default function Edukasi() {
  const { isAdmin } = useAuth();
  const [cat, setCat] = useState("all");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await client.get("/education");
      setItems(res.data || []);
    } catch (e) {
      toast.error(e.response?.data?.message || "Gagal memuat edukasi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = items.filter((x) => (cat === "all" ? true : x.kategori === cat));

  async function submitEdu(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const t = toast.loading("Menyimpan…");
    try {
      await client.post("/education", {
        judul: fd.get("judul"),
        kategori: fd.get("kategori"),
        isi: fd.get("isi"),
        mediaUrl: fd.get("mediaUrl") || null,
        publishedAt: new Date().toISOString(),
      });
      toast.success("Materi ditambahkan", { id: t });
      setOpen(false);
      e.target.reset();
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyimpan", { id: t });
    }
  }

  if (loading && items.length === 0) {
    return <LoadingSpinner label="Memuat edukasi…" />;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Edukasi</h1>
          <p className="text-sm text-stone-600">Materi untuk pekerja dan keluarga.</p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-lg bg-w4v-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95"
          >
            Tambah materi
          </button>
        )}
      </header>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${
              cat === c.id ? "bg-w4v-primary text-white ring-w4v-primary" : "bg-white text-stone-700 ring-stone-200 hover:bg-stone-50"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((m) => (
          <article key={m.id} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-100">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-base font-bold text-stone-900">{m.judul}</h2>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-amber-900 ring-1 ring-amber-100">
                {m.kategori}
              </span>
            </div>
            <p className="mt-3 line-clamp-4 text-sm text-stone-600">{m.isi || ""}</p>
            <button
              type="button"
              className="mt-4 w-full rounded-lg bg-w4v-accent py-2 text-sm font-bold text-stone-900 hover:brightness-95"
              onClick={() => toast.success("Unduhan akan dihubungkan ke file di server")}
            >
              Unduh Materi
            </button>
          </article>
        ))}
      </div>

      {open && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl ring-1 ring-stone-200">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-bold text-stone-900">Tambah materi</h3>
              <button type="button" className="text-sm font-semibold text-stone-500" onClick={() => setOpen(false)}>
                Tutup
              </button>
            </div>
            <form className="mt-4 grid gap-3 text-sm" onSubmit={submitEdu}>
              <input name="judul" required className="rounded-lg border border-stone-200 px-3 py-2" placeholder="Judul" />
              <select name="kategori" className="rounded-lg border border-stone-200 px-3 py-2" required>
                <option value="menanam">Menanam</option>
                <option value="sampah">Sampah</option>
                <option value="kerajinan">Kerajinan</option>
              </select>
              <textarea name="isi" rows={5} className="rounded-lg border border-stone-200 px-3 py-2" placeholder="Isi" />
              <input name="mediaUrl" className="rounded-lg border border-stone-200 px-3 py-2" placeholder="URL media (opsional)" />
              <button type="submit" className="rounded-lg bg-w4v-primary py-2.5 font-semibold text-white hover:opacity-95">
                Simpan
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
