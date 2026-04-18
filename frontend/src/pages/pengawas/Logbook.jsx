import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import client from "../../api/client.js";
import LoadingSpinner from "../../components/ui/LoadingSpinner.jsx";

export default function Logbook() {
  const [loading, setLoading] = useState(true);
  const [workers, setWorkers] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [workerId, setWorkerId] = useState("");
  const [scheduleId, setScheduleId] = useState("");
  const [tanggal, setTanggal] = useState(format(new Date(), "yyyy-MM-dd"));
  const [hadir, setHadir] = useState(true);
  const [deskripsi, setDeskripsi] = useState("");
  const [luas, setLuas] = useState("");
  const [volume, setVolume] = useState("");
  const [lastLogId, setLastLogId] = useState(null);
  const [file, setFile] = useState(null);
  const [jenisFoto, setJenisFoto] = useState("after");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const date = format(new Date(), "yyyy-MM-dd");
      const [wk, sch] = await Promise.all([
        client.get("/workers", { params: { limit: 200 } }),
        client.get("/schedules/week", { params: { date } }),
      ]);
      const wlist = Array.isArray(wk.data) ? wk.data : wk.data?.data || [];
      setWorkers(wlist);
      setSchedules(sch.data?.data || []);
      if (wlist[0]) setWorkerId(String(wlist[0].id));
      const s0 = (sch.data?.data || [])[0];
      if (s0) setScheduleId(String(s0.id));
    } catch (e) {
      toast.error(e.response?.data?.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function simpanLog(e) {
    e.preventDefault();
    if (!workerId || !scheduleId) {
      toast.error("Pilih pekerja dan jadwal");
      return;
    }
    const t = toast.loading("Menyimpan log…");
    try {
      const res = await client.post("/daily-logs", {
        workerId: Number(workerId),
        scheduleId: Number(scheduleId),
        tanggal,
        hadir,
        deskripsiAktivitas: deskripsi,
        luasAreaDibersihkan: luas ? Number(luas) : null,
        volumeSampah: volume ? Number(volume) : null,
      });
      setLastLogId(res.data?.id || null);
      toast.success("Log harian tersimpan", { id: t });
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyimpan log", { id: t });
    }
  }

  async function uploadEvidence(e) {
    e.preventDefault();
    if (!lastLogId) {
      toast.error("Simpan log harian terlebih dahulu");
      return;
    }
    if (!file) {
      toast.error("Pilih foto");
      return;
    }
    const fd = new FormData();
    fd.append("photo", file);
    fd.append("dailyLogId", String(lastLogId));
    fd.append("jenis", jenisFoto);
    const p = toast.loading("Mengunggah…");
    try {
      await client.post("/work-evidence", fd);
      toast.success("Bukti berhasil diunggah", { id: p });
      setFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload gagal", { id: p });
    }
  }

  if (loading && workers.length === 0) {
    return <LoadingSpinner label="Memuat logbook…" />;
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-stone-900">Logbook harian</h1>
        <p className="text-sm text-stone-600">Catat kehadiran, progres, lalu unggah bukti ke server.</p>
      </header>

      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-stone-100">
        <h2 className="text-sm font-semibold text-stone-900">Log harian</h2>
        <form className="mt-4 grid gap-3 text-sm" onSubmit={simpanLog}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-stone-600">Pekerja</label>
              <select
                className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
                value={workerId}
                onChange={(e) => setWorkerId(e.target.value)}
              >
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.nama}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-stone-600">Jadwal (minggu ini)</label>
              <select
                className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
                value={scheduleId}
                onChange={(e) => setScheduleId(e.target.value)}
              >
                {schedules.map((s) => (
                  <option key={s.id} value={s.id}>
                    {String(s.tanggal).slice(0, 10)} — {s.shiftLabel || s.program?.namaProgram}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-600">Tanggal</label>
            <input
              type="date"
              className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={hadir} onChange={(e) => setHadir(e.target.checked)} />
            Hadir
          </label>
          <textarea
            className="rounded-lg border border-stone-200 px-3 py-2"
            rows={4}
            placeholder="Deskripsi aktivitas"
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              className="rounded-lg border border-stone-200 px-3 py-2"
              placeholder="Luas area (opsional)"
              value={luas}
              onChange={(e) => setLuas(e.target.value)}
            />
            <input
              className="rounded-lg border border-stone-200 px-3 py-2"
              placeholder="Volume sampah (opsional)"
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
            />
          </div>
          <button type="submit" className="rounded-lg bg-w4v-primary px-4 py-2 font-semibold text-white hover:opacity-95">
            Simpan log
          </button>
          {lastLogId && <p className="text-xs text-emerald-700">Log tersimpan: ID {lastLogId}. Lanjut unggah bukti.</p>}
        </form>
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-stone-100">
        <h2 className="text-sm font-semibold text-stone-900">Unggah bukti (foto)</h2>
        <p className="text-xs text-stone-500">Endpoint: POST /api/work-evidence (multipart)</p>
        <form className="mt-4 space-y-3 text-sm" onSubmit={uploadEvidence}>
          <select
            className="w-full rounded-lg border border-stone-200 px-3 py-2"
            value={jenisFoto}
            onChange={(e) => setJenisFoto(e.target.value)}
          >
            <option value="before">Sebelum</option>
            <option value="after">Sesudah</option>
          </select>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <button type="submit" className="rounded-lg bg-w4v-accent px-4 py-2 text-sm font-bold text-stone-900 hover:brightness-95">
            Unggah foto
          </button>
        </form>
      </section>
    </div>
  );
}
