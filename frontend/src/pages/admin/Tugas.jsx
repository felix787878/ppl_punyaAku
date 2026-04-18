import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import id from "date-fns/locale/id";
import "react-big-calendar/lib/css/react-big-calendar.css";
import client from "../../api/client.js";
import MapPinPicker from "../../components/MapPinPicker.jsx";
import LoadingSpinner from "../../components/ui/LoadingSpinner.jsx";
import { ProgramTypeBadge } from "../../components/ui/Badges.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const locales = { id };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: (date) => startOfWeek(date, { weekStartsOn: 1 }),
  getDay,
  locales,
});

function eventStyleGetter(event) {
  const j = event.resource?.jenis || "kebersihan";
  const bg = j === "pertanian" ? "#2D7A4F" : j === "kerajinan" ? "#EAB308" : "#DC2626";
  return {
    style: {
      backgroundColor: bg,
      borderRadius: "0.5rem",
      color: "#fff",
      border: "none",
      opacity: 0.95,
    },
  };
}

function scheduleToEvents(rows) {
  return (rows || []).map((s) => {
    const jenis = (s.program?.jenisProgram || "kebersihan").toLowerCase();
    const d = String(s.tanggal).slice(0, 10);
    const jm = String(s.jamMulai || "08:00:00").slice(0, 8);
    const js = String(s.jamSelesai || "10:00:00").slice(0, 8);
    const start = new Date(`${d}T${jm.length === 5 ? `${jm}:00` : jm}`);
    const end = new Date(`${d}T${js.length === 5 ? `${js}:00` : js}`);
    return {
      id: s.id,
      title: s.shiftLabel || s.program?.namaProgram || "Jadwal",
      start,
      end,
      resource: {
        jenis,
        deskripsi: s.program?.deskripsi || "",
        raw: s,
      },
    };
  });
}

export default function Tugas() {
  const { isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("week");
  const [events, setEvents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [areas, setAreas] = useState([]);
  const [pin, setPin] = useState([-6.9175, 107.6191]);
  const [form, setForm] = useState({
    nama: "",
    tipe: "kebersihan",
    deskripsi: "",
    programId: "",
    workAreaId: "",
    pengawasId: "",
    upah: "",
    tanggal: format(new Date(), "yyyy-MM-dd"),
    jamMulai: "08:00",
    jamSelesai: "10:00",
    workers: [],
  });

  const loadWeek = useCallback(async () => {
    setLoading(true);
    try {
      const date = format(new Date(), "yyyy-MM-dd");
      const res = await client.get("/schedules/week", { params: { date } });
      setEvents(scheduleToEvents(res.data?.data || []));
    } catch (e) {
      toast.error(e.response?.data?.message || "Gagal memuat jadwal");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeek();
  }, [loadWeek]);

  useEffect(() => {
    if (!programs.length) return;
    const t = (form.tipe || "").toLowerCase();
    const match = programs.find((p) => (p.jenisProgram || "").toLowerCase() === t);
    if (match) {
      setForm((f) => (f.programId === String(match.id) ? f : { ...f, programId: String(match.id) }));
    }
  }, [form.tipe, programs]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    (async () => {
      try {
        const [prog, wk, ar] = await Promise.all([
          client.get("/programs"),
          client.get("/workers", { params: { limit: 100 } }),
          client.get("/work-areas"),
        ]);
        if (cancelled) return;
        const plist = prog.data || [];
        const wlist = Array.isArray(wk.data) ? wk.data : wk.data?.data || [];
        const alist = ar.data || [];
        setPrograms(plist);
        setWorkers(wlist);
        setAreas(alist);
        const p0 = plist[0];
        const a0 = alist[0];
        setForm((f) => ({
          ...f,
          programId: p0 ? String(p0.id) : "",
          workAreaId: a0 ? String(a0.id) : "",
        }));
      } catch (e) {
        if (!cancelled) toast.error(e.response?.data?.message || "Gagal memuat form");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const calendarMessages = useMemo(
    () => ({
      today: "Hari ini",
      previous: "Sebelumnya",
      next: "Berikutnya",
      month: "Bulan",
      week: "Minggu",
      day: "Hari",
      agenda: "Agenda",
    }),
    []
  );

  async function addEvent(e) {
    e.preventDefault();
    const pid = Number(form.programId);
    const waid = Number(form.workAreaId);
    if (!pid || !waid) {
      toast.error("Pilih program dan area kerja");
      return;
    }
    const workerIds = (Array.isArray(form.workers) ? form.workers : []).map(Number).filter(Boolean);
    const t = toast.loading("Menyimpan jadwal…");
    try {
      await client.post("/schedules", {
        programId: pid,
        workAreaId: waid,
        tanggal: form.tanggal,
        jamMulai: form.jamMulai,
        jamSelesai: form.jamSelesai,
        shiftLabel: form.nama || undefined,
        workerIds,
      });
      toast.success("Jadwal ditambahkan", { id: t });
      await loadWeek();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyimpan", { id: t });
    }
  }

  if (loading && events.length === 0 && !isAdmin) {
    return <LoadingSpinner label="Memuat jadwal…" />;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Tugas</h1>
          <p className="text-sm text-stone-600">
            {isAdmin ? "Kalender mingguan dan penjadwalan aktivitas." : "Jadwal yang ditugaskan kepada tim."}
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <button
            type="button"
            className={`rounded-lg px-3 py-1.5 font-semibold ${view === "week" ? "bg-w4v-primary text-white" : "bg-white text-stone-700 ring-1 ring-stone-200"}`}
            onClick={() => setView("week")}
          >
            Mingguan
          </button>
          <button
            type="button"
            className={`rounded-lg px-3 py-1.5 font-semibold ${view === "day" ? "bg-w4v-primary text-white" : "bg-white text-stone-700 ring-1 ring-stone-200"}`}
            onClick={() => setView("day")}
          >
            Harian
          </button>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <section className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-stone-100">
          <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-stone-600">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-6 rounded" style={{ background: "#DC2626" }} /> Kebersihan
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-6 rounded" style={{ background: "#2D7A4F" }} /> Pertanian
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-6 rounded" style={{ background: "#EAB308" }} /> Kerajinan
            </span>
          </div>
          {loading ? (
            <LoadingSpinner label="Memuat kalender…" />
          ) : (
            <Calendar
              culture="id"
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ height: 640 }}
              views={["day", "week"]}
              view={view}
              onView={setView}
              defaultDate={new Date()}
              messages={calendarMessages}
              eventPropGetter={eventStyleGetter}
              onSelectEvent={(ev) => setSelected(ev)}
            />
          )}
        </section>

        {isAdmin && (
          <aside className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-stone-100">
            <h2 className="text-sm font-semibold text-stone-900">Form tugas baru</h2>
            <form className="space-y-3 text-sm" onSubmit={addEvent}>
              <div>
                <label className="text-xs font-semibold text-stone-600">Nama aktivitas</label>
                <input
                  className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
                  value={form.nama}
                  onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))}
                  placeholder="Contoh: Sapu area pasar"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-600">Tipe aktivitas</label>
                <select
                  className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
                  value={form.tipe}
                  onChange={(e) => setForm((f) => ({ ...f, tipe: e.target.value }))}
                >
                  <option value="kebersihan">Kebersihan</option>
                  <option value="pertanian">Pertanian</option>
                  <option value="kerajinan">Kerajinan</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-600">Program (otomatis dari tipe)</label>
                <select
                  className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
                  value={form.programId}
                  onChange={(e) => setForm((f) => ({ ...f, programId: e.target.value }))}
                >
                  {(programs || []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.namaProgram}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-600">Deskripsi</label>
                <textarea
                  className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
                  rows={3}
                  value={form.deskripsi}
                  onChange={(e) => setForm((f) => ({ ...f, deskripsi: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-600">Area kerja</label>
                <select
                  className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
                  value={form.workAreaId}
                  onChange={(e) => setForm((f) => ({ ...f, workAreaId: e.target.value }))}
                >
                  <option value="">— Pilih —</option>
                  {(areas || []).map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.namaArea}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-600">Lokasi (klik peta)</label>
                <div className="mt-1">
                  <MapPinPicker value={pin} onChange={setPin} />
                </div>
                <div className="mt-1 text-xs text-stone-500">
                  {pin[0].toFixed(5)}, {pin[1].toFixed(5)} (referensi visual)
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-600">Pengawas (catatan)</label>
                <input
                  className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
                  value={form.pengawasId}
                  onChange={(e) => setForm((f) => ({ ...f, pengawasId: e.target.value }))}
                  placeholder="ID atau nama — tidak disimpan ke server pada versi ini"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-600">Pekerja (multi)</label>
                <select
                  multiple
                  className="mt-1 h-28 w-full rounded-lg border border-stone-200 px-3 py-2"
                  value={form.workers.map(String)}
                  onChange={(e) => {
                    const v = Array.from(e.target.selectedOptions).map((o) => o.value);
                    setForm((f) => ({ ...f, workers: v }));
                  }}
                >
                  {(workers || []).map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.nama}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-stone-600">Upah (Rp)</label>
                  <input
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
                    value={form.upah}
                    onChange={(e) => setForm((f) => ({ ...f, upah: e.target.value }))}
                    placeholder="85000"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-600">Tanggal</label>
                  <input
                    type="date"
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
                    value={form.tanggal}
                    onChange={(e) => setForm((f) => ({ ...f, tanggal: e.target.value }))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-stone-600">Jam mulai</label>
                  <input
                    type="time"
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
                    value={form.jamMulai}
                    onChange={(e) => setForm((f) => ({ ...f, jamMulai: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-600">Jam selesai</label>
                  <input
                    type="time"
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2"
                    value={form.jamSelesai}
                    onChange={(e) => setForm((f) => ({ ...f, jamSelesai: e.target.value }))}
                  />
                </div>
              </div>
              <button type="submit" className="w-full rounded-lg bg-w4v-accent py-2.5 text-sm font-bold text-stone-900 hover:brightness-95">
                Tambah ke kalender
              </button>
            </form>
          </aside>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl ring-1 ring-stone-200">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-stone-900">{selected.title}</h3>
                <div className="mt-2">
                  <ProgramTypeBadge type={selected.resource?.jenis} />
                </div>
              </div>
              <button type="button" className="text-sm font-semibold text-stone-500 hover:text-stone-800" onClick={() => setSelected(null)}>
                Tutup
              </button>
            </div>
            <dl className="mt-4 space-y-2 text-sm text-stone-700">
              <div className="flex justify-between gap-4">
                <dt className="text-stone-500">Mulai</dt>
                <dd className="font-medium">{format(selected.start, "dd MMM yyyy HH:mm", { locale: id })}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-stone-500">Selesai</dt>
                <dd className="font-medium">{format(selected.end, "dd MMM yyyy HH:mm", { locale: id })}</dd>
              </div>
              {selected.resource?.deskripsi && (
                <div>
                  <dt className="text-stone-500">Deskripsi program</dt>
                  <dd className="mt-1 rounded-lg bg-stone-50 p-3 text-stone-800">{selected.resource.deskripsi}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
