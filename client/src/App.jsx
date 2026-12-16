import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import api from "./api";
import Login from "./pages/Login";
import Leads from "./pages/Leads";

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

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
            <button onClick={logout} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Logout</button>
          </header>
          <main className="mx-auto max-w-6xl p-6">
            <Leads user={user} />
          </main>
        </div>
      ) : (
        <Login onLogin={loadUser} />
      )}
    </>
  );
}