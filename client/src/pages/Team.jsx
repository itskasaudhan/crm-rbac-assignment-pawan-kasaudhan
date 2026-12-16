import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api";

const fail = (err) => toast.error(err.response?.data?.message || "Something went wrong");

export default function Team() {
  const [users, setUsers] = useState([]);
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    api.get("/users").then((r) => setUsers(r.data)).catch(fail);
    api.get("/templates").then((r) => setTemplates(r.data)).catch(fail);
  }, []);

  const assign = async (id, templateId) => {
    try {
      const res = await api.patch(`/users/${id}/template`, { templateId: templateId || null });
      setUsers((prev) => prev.map((u) => (u._id === id ? res.data : u)));
      toast.success("Template updated");
    } catch (err) { fail(err); }
  };

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-slate-900">Team members</h2>
      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {users.map((u) => (
          <div key={u._id} className="flex items-center gap-3 px-5 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-medium text-indigo-700">
              {u.name[0]}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-900">{u.name}</p>
              <p className="text-xs text-slate-500">{u.email}</p>
            </div>
            {u.isOwner ? (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-700">Owner</span>
            ) : (
              <select value={u.templateId?._id || ""} onChange={(e) => assign(u._id, e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="">No template</option>
                {templates.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}