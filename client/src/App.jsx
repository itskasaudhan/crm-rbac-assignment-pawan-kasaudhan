import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import api from "./api";
import Login from "./pages/Login";
import Leads from "./pages/Leads";
import Templates from "./pages/Templates";
import Team from "./pages/Team";

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState("Leads");

  const loadUser = () =>
    api.get("/auth/me")
      .then((res) => setUser(res.data))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));

  useEffect(() => {
    loadUser();
  }, []);

  const logout = async () => {
    await api.post("/auth/logout");
    setUser(null);
    setTab("Leads");
  };

  if (checking) return null;

  return (
    <>
      <Toaster />
      {user ? (
        <div className="min-h-screen bg-slate-50">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
            <div>
              <h1 className="font-semibold text-slate-900">CRM Access</h1>
              <p className="text-xs text-slate-500">
                {user.name} · {user.isOwner ? "Owner" : user.templateId?.name || "No template"}
              </p>
            </div>
            {user.isOwner && (
              <nav className="flex gap-1">
                {["Leads", "Templates", "Team"].map((t) => (
                  <button key={t} onClick={() => setTab(t)}
                    className={`rounded-lg px-4 py-2 text-sm ${tab === t ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"}`}>
                    {t}
                  </button>
                ))}
              </nav>
            )}
            <button onClick={logout} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Logout</button>
          </header>
          <main className="mx-auto max-w-6xl p-6">
            {user.isOwner && tab === "Templates" ? <Templates />
              : user.isOwner && tab === "Team" ? <Team />
              : <Leads user={user} />}
          </main>
        </div>
      ) : (
        <Login onLogin={loadUser} />
      )}
    </>
  );
}