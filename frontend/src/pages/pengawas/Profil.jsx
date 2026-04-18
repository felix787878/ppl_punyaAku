import { useAuth } from "../../context/AuthContext.jsx";

export default function Profil() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-stone-900">Profil pengawas</h1>
        <p className="text-sm text-stone-600">Informasi akun dari sesi JWT.</p>
      </header>

      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-stone-100">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4 border-b border-stone-100 pb-3">
            <dt className="text-stone-500">Nama</dt>
            <dd className="font-semibold text-stone-900">{user?.nama}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-stone-100 pb-3">
            <dt className="text-stone-500">Email</dt>
            <dd className="font-medium text-stone-800">{user?.email}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-stone-500">Peran</dt>
            <dd className="font-medium text-stone-800 capitalize">{user?.role}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
