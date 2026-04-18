import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import client from "../../api/client.js";
import LoadingSpinner from "../../components/ui/LoadingSpinner.jsx";
import { SkillBadge } from "../../components/ui/Badges.jsx";
import { MOCK_CHAT_THREADS } from "../../data/mock.js";

export default function PengawasAdmin() {
  const [loading, setLoading] = useState(true);
  const [workers, setWorkers] = useState([]);
  const [pending, setPending] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [activeChat, setActiveChat] = useState(MOCK_CHAT_THREADS[0]?.id || null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [wk, ev] = await Promise.all([
        client.get("/workers", { params: { limit: 50 } }),
        client.get("/work-evidence", { params: { statusValidasi: "pending", limit: 20 } }),
      ]);
      const wlist = Array.isArray(wk.data) ? wk.data : wk.data?.data || [];
      setWorkers(wlist);
      setPending(ev.data || []);
    } catch (e) {
      toast.error(e.response?.data?.message || "Gagal memuat data pengawas");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && workers.length === 0) {
    return <LoadingSpinner label="Memuat…" />;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-stone-900">Pengawas</h1>
            <p className="text-sm text-stone-600">Data pekerja & bukti menunggu validasi.</p>
          </div>
          <button
            type="button"
            onClick={() => setOpenModal(true)}
            className="rounded-lg bg-w4v-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95"
          >
            Tambah Pengawas
          </button>
        </header>

        <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-100">
          <div className="overflow-x-auto rounded-xl ring-1 ring-stone-100">
            <table className="min-w-full divide-y divide-stone-100 text-sm">
              <thead className="bg-stone-50 text-left text-xs font-semibold uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-4 py-3">No</th>
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Kemampuan</th>
                  <th className="px-4 py-3">Bukti pending</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {workers.map((s, i) => {
                  const thumb = pending.find((p) => p.dailyLog?.worker?.id === s.id);
                  return (
                    <tr key={s.id}>
                      <td className="px-4 py-3 text-stone-600">{i + 1}</td>
                      <td className="px-4 py-3 font-medium text-stone-900">{s.nama}</td>
                      <td className="px-4 py-3">
                        <SkillBadge skill={s.kemampuanUtama} />
                      </td>
                      <td className="px-4 py-3">
                        {thumb?.filePath ? (
                          <img src={thumb.filePath} alt="" className="h-10 w-10 rounded-md object-cover ring-1 ring-stone-200" />
                        ) : (
                          <span className="text-xs text-stone-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold hover:bg-stone-50">
                          Detail
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <aside className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-100">
        <h2 className="text-sm font-semibold text-stone-900">Pesan (mock)</h2>
        <p className="text-xs text-stone-500">Daftar percakapan contoh — bukan data server.</p>
        <ul className="space-y-2">
          {MOCK_CHAT_THREADS.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => setActiveChat(t.id)}
                className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition ${
                  activeChat === t.id ? "border-w4v-primary bg-emerald-50" : "border-stone-200 hover:bg-stone-50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-stone-900">{t.dari}</span>
                  <span className="text-xs text-stone-500">{t.waktu}</span>
                </div>
                <div className="mt-1 line-clamp-2 text-xs text-stone-600">{t.preview}</div>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl ring-1 ring-stone-200">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-bold text-stone-900">Tambah pengawas</h3>
              <button type="button" className="text-sm font-semibold text-stone-500 hover:text-stone-800" onClick={() => setOpenModal(false)}>
                Tutup
              </button>
            </div>
            <p className="mt-2 text-sm text-stone-600">
              Gunakan endpoint pendaftaran <code className="rounded bg-stone-100 px-1">/api/auth/register</code> dengan peran pengawas, atau tambahkan pengguna melalui basis data.
            </p>
            <button
              type="button"
              className="mt-4 w-full rounded-lg bg-w4v-primary py-2.5 font-semibold text-white hover:opacity-95"
              onClick={() => {
                setOpenModal(false);
                toast.success("Petunjuk ditampilkan");
              }}
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
