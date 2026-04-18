import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import client from "../../api/client.js";
import LoadingSpinner from "../../components/ui/LoadingSpinner.jsx";

export default function LaporanMasalah() {
  const [loading, setLoading] = useState(true);
  const [schedules, setSchedules] = useState([]);
  const [scheduleId, setScheduleId] = useState("");
  const [tanggal, setTanggal] = useState(format(new Date(), "yyyy-MM-dd"));
  const [deskripsi, setDeskripsi] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const dari = format(new Date(new Date().setDate(new Date().getDate() - 30)), "yyyy-MM-dd");
      const sampai = format(new Date(new Date().setDate(new Date().getDate() + 60)), "yyyy-MM-dd");
      const res = await client.get("/schedules", { params: { dari, sampai } });
      const rows = res.data || [];
      setSchedules(rows);
      if (rows[0]) setScheduleId(String(rows[0].id));
    } catch (e) {
      toast.error(e.response?.data?.message || "Gagal memuat jadwal");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function submit(e) {
    e.preventDefault();
    if (!scheduleId || !deskripsi.trim()) {
      toast.error("Lengkapi jadwal dan deskripsi");
      return;
    }
    const t = toast.loading("Mengirim…");
    try {
      await client.post("/field-issues", {
        scheduleId: Number(scheduleId),
        tanggal,
        deskripsiMasalah: deskripsi,
      });
      toast.success("Laporan masalah dikirim", { id: t });
      setDeskripsi("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal mengirim", { id: t });
    }
  }

  if (loading && schedules.length === 0) {
    return <LoadingSpinner label="Memuat jadwal…" />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-stone-900">Laporan masalah lapangan</h1>
        <p className="text-sm text-stone-600">Kirim ke database melalui API.</p>
      </header>

      <form onSubmit={submit} className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-stone-100">
        <div>
          <label className="text-xs font-semibold text-stone-600">Jadwal terkait</label>
          <select
            className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
            value={scheduleId}
            onChange={(e) => setScheduleId(e.target.value)}
          >
            {schedules.map((s) => (
              <option key={s.id} value={s.id}>
                {String(s.tanggal).slice(0, 10)} — {s.shiftLabel || `Jadwal #${s.id}`}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-stone-600">Tanggal</label>
          <input
            type="date"
            className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-stone-600">Deskripsi masalah</label>
          <textarea
            required
            rows={6}
            className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Jelaskan lokasi, risiko, dan kebutuhan tindak lanjut."
          />
        </div>
        <button type="submit" className="w-full rounded-lg bg-w4v-primary py-2.5 text-sm font-semibold text-white hover:opacity-95">
          Kirim laporan
        </button>
      </form>
    </div>
  );
}
