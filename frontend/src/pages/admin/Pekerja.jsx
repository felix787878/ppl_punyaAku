import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { differenceInYears, parseISO } from "date-fns";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import client from "../../api/client.js";
import LoadingSpinner from "../../components/ui/LoadingSpinner.jsx";
import { SkillBadge } from "../../components/ui/Badges.jsx";

const PAGE_SIZE = 8;

export default function Pekerja() {
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [skill, setSkill] = useState("all");
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [openModal, setOpenModal] = useState(false);
  const [chartUpah, setChartUpah] = useState([]);
  const [chartHadir, setChartHadir] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await client.get("/workers", {
        params: {
          page,
          limit: PAGE_SIZE,
          q: q || undefined,
          kemampuan: skill === "all" ? undefined : skill,
        },
      });
      const payload = res.data;
      const list = payload?.data ?? payload;
      setRows(Array.isArray(list) ? list : []);
      setMeta(payload?.meta || { total: list?.length || 0, totalPages: 1 });

      const all = await client.get("/workers", { params: { limit: 200 } });
      const allList = all.data?.data ?? all.data ?? [];
      const bySkill = { petani: 0, pembersih: 0, pengrajin: 0 };
      (Array.isArray(allList) ? allList : []).forEach((w) => {
        const k = (w.kemampuanUtama || "").toLowerCase();
        if (bySkill[k] != null) bySkill[k] += 1;
      });
      setChartUpah([
        { sektor: "Pertanian", total: bySkill.petani * 1_200_000 },
        { sektor: "Kebersihan", total: bySkill.pembersih * 950_000 },
        { sektor: "Kerajinan", total: bySkill.pengrajin * 1_050_000 },
      ]);
      setChartHadir([
        { minggu: "M1", rata: 88 },
        { minggu: "M2", rata: 91 },
        { minggu: "M3", rata: 86 },
        { minggu: "M4", rata: 93 },
      ]);
    } catch (e) {
      toast.error(e.response?.data?.message || "Gagal memuat pekerja");
    } finally {
      setLoading(false);
    }
  }, [page, q, skill]);

  useEffect(() => {
    load();
  }, [load]);

  async function submitWorker(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const householdId = fd.get("householdId");
    const payload = {
      nama: fd.get("nama"),
      tanggalLahir: fd.get("tanggalLahir") || null,
      kemampuanUtama: fd.get("kemampuanUtama"),
      alamat: fd.get("alamat") || "",
      householdId: Number(householdId),
    };
    const t = toast.loading("Menyimpan…");
    try {
      await client.post("/workers", payload);
      toast.success("Pekerja ditambahkan", { id: t });
      setOpenModal(false);
      e.target.reset();
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyimpan", { id: t });
    }
  }

  if (loading && rows.length === 0) {
    return <LoadingSpinner label="Memuat pekerja…" />;
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Pekerja</h1>
          <p className="text-sm text-stone-600">Data pekerja dari server.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpenModal(true)}
          className="rounded-lg bg-w4v-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95"
        >
          Tambah Pekerja
        </button>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-100 lg:col-span-2">
          <h2 className="text-sm font-semibold text-stone-900">Distribusi upah per sektor (estimasi)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartUpah}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="sektor" />
                <YAxis tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}jt`} />
                <Tooltip formatter={(v) => [`Rp${Number(v).toLocaleString("id-ID")}`, "Total"]} />
                <Bar dataKey="total" fill="#2D7A4F" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-100">
          <h2 className="text-sm font-semibold text-stone-900">Rata-rata kehadiran mingguan (indikator)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartHadir}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="minggu" />
                <YAxis domain={[70, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="rata" stroke="#F5A623" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-100">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-stone-900">Daftar pekerja</h2>
            <p className="text-xs text-stone-500">Pencarian dan filter kemampuan.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Cari nama…"
              className="w-56 rounded-lg border border-stone-200 px-3 py-2 text-sm"
            />
            <select
              value={skill}
              onChange={(e) => {
                setPage(1);
                setSkill(e.target.value);
              }}
              className="rounded-lg border border-stone-200 px-3 py-2 text-sm"
            >
              <option value="all">Semua kemampuan</option>
              <option value="petani">Petani</option>
              <option value="pembersih">Pembersih</option>
              <option value="pengrajin">Pengrajin</option>
            </select>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl ring-1 ring-stone-100">
          <table className="min-w-full divide-y divide-stone-100 text-sm">
            <thead className="bg-stone-50 text-left text-xs font-semibold uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-4 py-3">No</th>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Kemampuan</th>
                <th className="px-4 py-3">Umur</th>
                <th className="px-4 py-3">Status keluarga</th>
                <th className="px-4 py-3">ID Keluarga</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {rows.map((w, idx) => {
                let umur = "—";
                try {
                  if (w.tanggalLahir) umur = String(differenceInYears(new Date(), parseISO(w.tanggalLahir)));
                } catch {
                  umur = "—";
                }
                return (
                  <tr key={w.id}>
                    <td className="px-4 py-3 text-stone-600">{(page - 1) * PAGE_SIZE + idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-stone-900">{w.nama}</td>
                    <td className="px-4 py-3">
                      <SkillBadge skill={w.kemampuanUtama} />
                    </td>
                    <td className="px-4 py-3 text-stone-700">{umur}</td>
                    <td className="px-4 py-3 text-stone-700">{w.statusKeluarga || "—"}</td>
                    <td className="px-4 py-3 text-stone-700">{w.householdId}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button type="button" className="rounded-lg bg-w4v-accent px-2 py-1 text-xs font-bold text-stone-900 hover:brightness-95">
                          Beri Penghargaan
                        </button>
                        <button type="button" className="rounded-lg border border-stone-200 px-2 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-50">
                          Catat Upah
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm text-stone-600">
          <div>
            Halaman {page} / {meta.totalPages || 1} — Total {meta.total ?? rows.length}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-stone-200 px-3 py-1.5 font-semibold hover:bg-stone-50 disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={page >= (meta.totalPages || 1)}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-stone-200 px-3 py-1.5 font-semibold hover:bg-stone-50 disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </section>

      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl ring-1 ring-stone-200">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-bold text-stone-900">Tambah pekerja</h3>
              <button type="button" className="text-sm font-semibold text-stone-500 hover:text-stone-800" onClick={() => setOpenModal(false)}>
                Tutup
              </button>
            </div>
            <form className="mt-4 grid gap-3 text-sm" onSubmit={submitWorker}>
              <input name="nama" className="rounded-lg border border-stone-200 px-3 py-2" placeholder="Nama lengkap" required />
              <input name="tanggalLahir" type="date" className="rounded-lg border border-stone-200 px-3 py-2" />
              <select name="kemampuanUtama" className="rounded-lg border border-stone-200 px-3 py-2" defaultValue="petani" required>
                <option value="petani">Petani</option>
                <option value="pembersih">Pembersih</option>
                <option value="pengrajin">Pengrajin</option>
              </select>
              <textarea name="alamat" className="rounded-lg border border-stone-200 px-3 py-2" rows={2} placeholder="Alamat" />
              <input
                name="householdId"
                type="number"
                min="1"
                className="rounded-lg border border-stone-200 px-3 py-2"
                placeholder="ID keluarga (household)"
                required
              />
              <p className="text-xs text-stone-500">Gunakan ID keluarga yang sudah ada di database (lihat seed: 1–5).</p>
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
