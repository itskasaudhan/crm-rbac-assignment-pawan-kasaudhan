import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";

const roles = ["owner", "manager", "senior", "junior"];
const orgs = [
  { name: "ABC Realty", domain: "abc.com" },
  { name: "XYZ Corp", domain: "xyz.com" },
];

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      await api.post("/auth/login", { email, password });
      await onLogin();
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const input = "w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="rounded-xl bg-indigo-600 p-2 text-white"><ShieldCheck /></div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">CRM Access</h1>
            <p className="text-sm text-slate-500">Sign in to your organisation</p>
          </div>
        </div>

        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); login(email, password); }}>
          <input className={input} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className={input} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button disabled={loading} className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">Demo accounts</p>
        <div className="space-y-3">
          {orgs.map((org) => (
            <div key={org.domain}>
              <p className="mb-1 text-sm text-slate-600">{org.name}</p>
              <div className="grid grid-cols-4 gap-2">
                {roles.map((role) => (
                  <button key={role} type="button" disabled={loading}
                    onClick={() => login(`${role}@${org.domain}`, "password123")}
                    className="rounded-lg border border-slate-200 py-1.5 text-xs capitalize text-slate-700 hover:border-indigo-500 hover:bg-indigo-50">
                    {role}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}