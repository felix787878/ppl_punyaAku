import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import client from "../../api/client.js";
import LoadingSpinner from "../../components/ui/LoadingSpinner.jsx";
import { StatusBadge } from "../../components/ui/Badges.jsx";

const programColor = {
  kebersihan: "#DC2626",
  pertanian: "#2D7A4F",
  kerajinan: "#EAB308",
};

const fills = {
  Petani: "#2D7A4F",
  Pembersih: "#DC2626",
  Pengrajin: "#EAB308",
};

function jenisLabel(j) {
  const x = (j || "").toLowerCase();
  if (x === "pertanian") return "Pertanian";
  if (x === "kerajinan") return "Kerajinan";
  return "Kebersihan";
}

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [mapAreas, setMapAreas] = useState([]);
  const [logs, setLogs] = useState([]);
  const [incentives, setIncentives] = useState([]);
  const [pengumuman, setPengumuman] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [st, areas, lg, inc, edu] = await Promise.all([
        client.get("/dashboard/stats"),
        client.get("/dashboard/map-areas"),
        client.get("/daily-logs", { params: { limit: 25 } }),
        client.get("/incentives"),
        client.get("/education"),
      ]);
      setStats(st.data);
      setMapAreas(areas.data);
      setLogs(lg.data);
      setIncentives(inc.data);
      setPengumuman((edu.data || []).slice(0, 5));
    } catch (e) {
      toast.error(e.response?.data?.message || "Gagal memuat dasbor");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const incentiveByLog = useMemo(() => {
    const m = {};
    (incentives || []).forEach((i) => {
      if (i.dailyLogId) m[i.dailyLogId] = i;
    });
    return m;
  }, [incentives]);

  const pieData = useMemo(() => {
    if (!stats?.workersBySkill) return [];
    return stats.workersBySkill.map((s) => ({
      name: s.name,
      value: s.value,
      fill: fills[s.name] || "#64748b",
    }));
  }, [stats]);

  const center = useMemo(() => {
    if (!mapAreas?.length) return [-6.9175, 107.6191];
    const a = mapAreas[0];
    return [a.latitude, a.longitude];
  }, [mapAreas]);

  async function validateEvidence(evId, statusValidasi) {
    const p = toast.loading(statusValidasi === "approved" ? "Menyetujui…" : "Menolak…");
    try {
      await client.put(`/work-evidence/${evId}/validate`, {
        statusValidasi,
        catatanValidasi: "",
      });
      toast.success(statusValidasi === "approved" ? "Bukti disetujui" : "Bukti ditolak", { id: p });
      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || "Gagal memvalidasi", { id: p });
    }
  }

  if (loading && !stats) {
    return <LoadingSpinner label="Memuat dasbor…" />;
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-stone-900">Dashboard</h1>
        <p className="text-sm text-stone-600">Ringkasan operasional program mikro desa.</p>
      </header>

      {loading && <p className="text-xs text-stone-500">Memperbarui data…</p>}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-stone-100 lg:col-span-1">
          <h2 className="text-sm font-semibold text-stone-800">Pekerja per kemampuan</h2>
          <p className="text-xs text-stone-500">Diagram donat</p>
          <div className="mt-4 h-64">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-stone-500">Belum ada data</div>
            )}
          </div>
          <ul className="mt-2 space-y-1 text-xs text-stone-600">
            {pieData.map((s) => (
              <li key={s.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: s.fill }} />
                  {s.name}
                </span>
                <span className="font-semibold text-stone-800">{s.value}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-stone-100 lg:col-span-2">
          <h2 className="text-sm font-semibold text-stone-800">Tugas mingguan</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {[
              {
                label: "Program aktif",
                value: stats?.activePrograms ?? "—",
                tone: "bg-emerald-50 text-emerald-800 ring-emerald-100",
              },
              {
                label: "Terjadwal (minggu ini)",
                value: stats?.weeklyTasksCount ?? "—",
                tone: "bg-amber-50 text-amber-900 ring-amber-100",
              },
              {
                label: "Selesai (hadir, minggu ini)",
                value: stats?.tugasSelesaiMingguIni ?? "—",
                tone: "bg-stone-50 text-stone-700 ring-stone-200",
              },
            ].map((c) => (
              <div key={c.label} className={`rounded-xl p-4 ring-1 ${c.tone}`}>
                <div className="text-xs font-medium opacity-80">{c.label}</div>
                <div className="mt-1 text-3xl font-bold">{c.value}</div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-stone-800">Aktivitas terbaru</h3>
            <div className="mt-3 overflow-x-auto rounded-xl ring-1 ring-stone-100">
              <table className="min-w-full divide-y divide-stone-100 text-sm">
                <thead className="bg-stone-50 text-left text-xs font-semibold uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="px-4 py-3">Pekerja</th>
                    <th className="px-4 py-3">Jenis</th>
                    <th className="px-4 py-3">Foto</th>
                    <th className="px-4 py-3">Pengawas</th>
                    <th className="px-4 py-3">Upah</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Status bukti</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 bg-white">
                  {logs.map((log) => {
                    const jp = log.schedule?.program?.jenisProgram;
                    const ev = (log.evidence && log.evidence[0]) || null;
                    const inc = incentiveByLog[log.id];
                    const pendingEv = (log.evidence || []).find((e) => e.statusValidasi === "pending");
                    return (
                      <tr key={log.id}>
                        <td className="px-4 py-3 font-medium text-stone-900">{log.worker?.nama || "—"}</td>
                        <td className="px-4 py-3 text-stone-700">{jenisLabel(jp)}</td>
                        <td className="px-4 py-3">
                          {ev?.filePath ? (
                            <img
                              src={ev.filePath}
                              alt=""
                              className="h-10 w-10 rounded-md object-cover ring-1 ring-stone-200"
                            />
                          ) : (
                            <span className="text-xs text-stone-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-stone-500">—</td>
                        <td className="px-4 py-3">
                          {inc ? `Rp${Number(inc.nominalUpah).toLocaleString("id-ID")}` : "—"}
                        </td>
                        <td className="px-4 py-3 text-stone-600">{String(log.tanggal).slice(0, 10)}</td>
                        <td className="px-4 py-3">
                          {ev ? <StatusBadge status={ev.statusValidasi} /> : <span className="text-xs text-stone-400">—</span>}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {pendingEv ? (
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                className="rounded-lg bg-w4v-primary px-2 py-1 text-xs font-semibold text-white hover:opacity-90"
                                onClick={() => validateEvidence(pendingEv.id, "approved")}
                              >
                                Setujui
                              </button>
                              <button
                                type="button"
                                className="rounded-lg border border-red-200 px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                                onClick={() => validateEvidence(pendingEv.id, "rejected")}
                              >
                                Tolak
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-stone-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-stone-100 lg:col-span-2">
          <h2 className="text-sm font-semibold text-stone-800">Peta area kerja</h2>
          <p className="text-xs text-stone-500">Data dari basis — OpenStreetMap.</p>
          <div className="mt-4 h-96">
            <MapContainer center={center} zoom={13} scrollWheelZoom className="h-full min-h-[24rem] rounded-xl">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {mapAreas.map((w) => {
                const jv = (w.jenisVisual || "kebersihan").toLowerCase();
                const fill = programColor[jv] || programColor.kebersihan;
                return (
                  <CircleMarker
                    key={w.id}
                    center={[w.latitude, w.longitude]}
                    radius={12}
                    pathOptions={{
                      color: fill,
                      fillColor: fill,
                      fillOpacity: 0.65,
                    }}
                  >
                    <Popup>
                      <div className="text-sm font-semibold">{w.namaArea}</div>
                      <div className="text-xs text-stone-600">{w.deskripsi || ""}</div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-stone-100">
          <h2 className="text-sm font-semibold text-stone-800">Pengumuman terbaru</h2>
          <p className="text-xs text-stone-500">Dari materi edukasi</p>
          <ul className="mt-4 space-y-3">
            {pengumuman.map((a) => (
              <li key={a.id} className="rounded-lg border border-stone-100 bg-stone-50/60 p-3">
                <div className="text-xs text-stone-500">
                  {a.publishedAt ? String(a.publishedAt).slice(0, 10) : "—"}
                </div>
                <div className="mt-1 font-semibold text-stone-900">{a.judul}</div>
                <p className="mt-1 line-clamp-2 text-xs text-stone-600">{a.isi || ""}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
