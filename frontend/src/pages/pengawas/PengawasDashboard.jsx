import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import client from "../../api/client.js";
import LoadingSpinner from "../../components/ui/LoadingSpinner.jsx";

export default function PengawasDashboard() {
  const [loading, setLoading] = useState(true);
  const [hariIni, setHariIni] = useState([]);
  const [catatan, setCatatan] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const date = format(new Date(), "yyyy-MM-dd");
      const res = await client.get("/schedules/week", { params: { date } });
      const rows = res.data?.data || [];
      const today = rows.filter((s) => String(s.tanggal).slice(0, 10) === date);
      setHariIni(today);
    } catch (e) {
      toast.error(e.response?.data?.message || "Gagal memuat jadwal");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <LoadingSpinner label="Memuat dasbor…" />;
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-stone-900">Dashboard Pengawas</h1>
        <p className="text-sm text-stone-600">Jadwal hari ini dari server.</p>
      </header>

      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-stone-100">
        <h2 className="text-sm font-semibold text-stone-900">Jadwal hari ini</h2>
        {hariIni.length === 0 ? (
          <p className="mt-4 text-sm text-stone-500">Tidak ada jadwal untuk tanggal {format(new Date(), "dd MMM yyyy")}.</p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-100">
            {hariIni.map((s) => (
              <li key={s.id} className="py-4">
                <div className="font-semibold text-stone-900">{s.shiftLabel || s.program?.namaProgram}</div>
                <div className="text-xs text-stone-500">
                  {String(s.jamMulai).slice(0, 5)}–{String(s.jamSelesai).slice(0, 5)} · {s.workArea?.namaArea}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-stone-100">
        <h2 className="text-sm font-semibold text-stone-900">Catatan progres singkat</h2>
        <textarea
          className="mt-3 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
          rows={5}
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          placeholder="Ringkas kondisi lapangan (disimpan lokal di browser untuk sementara)…"
        />
        <button
          type="button"
          onClick={() => toast.success("Catatan disimpan di peramban (mock lokal)")}
          className="mt-3 rounded-lg bg-w4v-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
        >
          Simpan catatan lokal
        </button>
      </section>
    </div>
  );
}
