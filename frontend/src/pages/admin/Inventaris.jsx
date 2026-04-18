import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import client from "../../api/client.js";
import LoadingSpinner from "../../components/ui/LoadingSpinner.jsx";

export default function Inventaris() {
  const [tab, setTab] = useState("items");
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [production, setProduction] = useState([]);
  const [distribution, setDistribution] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nama: "", kategori: "", satuan: "", stok: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [inv, prod, dist] = await Promise.all([
        client.get("/inventory"),
        client.get("/production-records"),
        client.get("/distribution-records"),
      ]);
      setItems(inv.data || []);
      setProduction(prod.data || []);
      setDistribution(dist.data || []);
    } catch (e) {
      toast.error(e.response?.data?.message || "Gagal memuat inventaris");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function saveItem(e) {
    e.preventDefault();
    const t = toast.loading("Menyimpan…");
    try {
      if (editing) {
        await client.put(`/inventory/${editing.id}`, {
          namaItem: form.nama,
          kategori: form.kategori,
          satuan: form.satuan,
          stokSaatIni: Number(form.stok),
        });
        toast.success("Item diperbarui", { id: t });
      } else {
        await client.post("/inventory", {
          namaItem: form.nama,
          kategori: form.kategori,
          satuan: form.satuan,
          stokSaatIni: Number(form.stok),
        });
        toast.success("Item ditambahkan", { id: t });
      }
      setEditing(null);
      setForm({ nama: "", kategori: "", satuan: "", stok: "" });
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyimpan", { id: t });
    }
  }

  function startEdit(it) {
    setEditing(it);
    setForm({
      nama: it.namaItem,
      kategori: it.kategori || "",
      satuan: it.satuan,
      stok: String(it.stokSaatIni ?? ""),
    });
  }

  async function remove(id) {
    if (!window.confirm("Hapus item ini?")) return;
    const t = toast.loading("Menghapus…");
    try {
      await client.delete(`/inventory/${id}`);
      toast.success("Item dihapus", { id: t });
      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || "Gagal menghapus", { id: t });
    }
  }

  if (loading && items.length === 0) {
    return <LoadingSpinner label="Memuat inventaris…" />;
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-stone-900">Inventaris</h1>
        <p className="text-sm text-stone-600">Stok, produksi, dan distribusi.</p>
      </header>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "items", label: "Stok barang" },
          { id: "prod", label: "Produksi" },
          { id: "dist", label: "Distribusi" },
        ].map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setTab(x.id)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ring-1 transition ${
              tab === x.id ? "bg-w4v-primary text-white ring-w4v-primary" : "bg-white text-stone-700 ring-stone-200 hover:bg-stone-50"
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>

      {tab === "items" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-100">
            <h2 className="text-sm font-semibold text-stone-900">Daftar item</h2>
            <div className="mt-4 overflow-x-auto rounded-xl ring-1 ring-stone-100">
              <table className="min-w-full divide-y divide-stone-100 text-sm">
                <thead className="bg-stone-50 text-left text-xs font-semibold uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="px-4 py-3">Nama</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Satuan</th>
                    <th className="px-4 py-3">Stok</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 bg-white">
                  {items.map((it) => (
                    <tr key={it.id}>
                      <td className="px-4 py-3 font-medium text-stone-900">{it.namaItem}</td>
                      <td className="px-4 py-3 text-stone-700">{it.kategori}</td>
                      <td className="px-4 py-3 text-stone-700">{it.satuan}</td>
                      <td className="px-4 py-3 font-semibold text-stone-900">{it.stokSaatIni}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            className="rounded-lg border border-stone-200 px-2 py-1 text-xs font-semibold hover:bg-stone-50"
                            onClick={() => startEdit(it)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="rounded-lg border border-red-200 px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                            onClick={() => remove(it.id)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-100">
            <h2 className="text-sm font-semibold text-stone-900">{editing ? "Edit item" : "Tambah item"}</h2>
            <form className="mt-4 grid gap-3 text-sm" onSubmit={saveItem}>
              <input
                required
                className="rounded-lg border border-stone-200 px-3 py-2"
                placeholder="Nama item"
                value={form.nama}
                onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))}
              />
              <input
                className="rounded-lg border border-stone-200 px-3 py-2"
                placeholder="Kategori"
                value={form.kategori}
                onChange={(e) => setForm((f) => ({ ...f, kategori: e.target.value }))}
              />
              <input
                required
                className="rounded-lg border border-stone-200 px-3 py-2"
                placeholder="Satuan"
                value={form.satuan}
                onChange={(e) => setForm((f) => ({ ...f, satuan: e.target.value }))}
              />
              <input
                required
                type="number"
                step="0.01"
                className="rounded-lg border border-stone-200 px-3 py-2"
                placeholder="Stok"
                value={form.stok}
                onChange={(e) => setForm((f) => ({ ...f, stok: e.target.value }))}
              />
              <button type="submit" className="rounded-lg bg-w4v-primary py-2.5 font-semibold text-white hover:opacity-95">
                Simpan
              </button>
              {editing && (
                <button
                  type="button"
                  className="rounded-lg border border-stone-200 py-2.5 font-semibold text-stone-700 hover:bg-stone-50"
                  onClick={() => {
                    setEditing(null);
                    setForm({ nama: "", kategori: "", satuan: "", stok: "" });
                  }}
                >
                  Batal edit
                </button>
              )}
            </form>
          </aside>
        </div>
      )}

      {tab === "prod" && (
        <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-100">
          <h2 className="text-sm font-semibold text-stone-900">Catatan produksi</h2>
          <div className="mt-4 overflow-x-auto rounded-xl ring-1 ring-stone-100">
            <table className="min-w-full divide-y divide-stone-100 text-sm">
              <thead className="bg-stone-50 text-left text-xs font-semibold uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Jumlah</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Program</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {production.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-stone-900">{p.inventoryItem?.namaItem}</td>
                    <td className="px-4 py-3">{p.jumlah}</td>
                    <td className="px-4 py-3 text-stone-600">{p.tanggalProduksi}</td>
                    <td className="px-4 py-3 text-stone-700">{p.program?.namaProgram}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "dist" && (
        <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-100">
          <h2 className="text-sm font-semibold text-stone-900">Catatan distribusi</h2>
          <div className="mt-4 overflow-x-auto rounded-xl ring-1 ring-stone-100">
            <table className="min-w-full divide-y divide-stone-100 text-sm">
              <thead className="bg-stone-50 text-left text-xs font-semibold uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Jumlah</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Tujuan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {distribution.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3 font-medium text-stone-900">{d.inventoryItem?.namaItem}</td>
                    <td className="px-4 py-3">{d.jumlah}</td>
                    <td className="px-4 py-3 text-stone-600">{d.tanggalDistribusi}</td>
                    <td className="px-4 py-3 text-stone-700">{d.tujuan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
