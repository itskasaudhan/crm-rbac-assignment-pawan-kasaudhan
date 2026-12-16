import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";

const labels = {
  canView: "View leads",
  canCreate: "Create leads",
  canEdit: "Edit leads",
  canDelete: "Delete leads",
  canExport: "Export leads",
  canAssign: "Assign leads",
};
const empty = { name: "", visibility: "assigned", permissions: {} };
const input = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500";
const fail = (err) => toast.error(err.response?.data?.message || "Something went wrong");

export default function Templates() {
  const [templates, setTemplates] = useState([]);
  const [form, setForm] = useState(null);

  const load = () => api.get("/templates").then((r) => setTemplates(r.data)).catch(fail);

  useEffect(() => {
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    const { _id, name, visibility, permissions } = form;
    try {
      if (_id) await api.patch(`/templates/${_id}`, { name, visibility, permissions });
      else await api.post("/templates", { name, visibility, permissions });
      toast.success("Template saved");
      setForm(null);
      load();
    } catch (err) { fail(err); }
  };

  const remove = async (t) => {
    if (!window.confirm(`Delete ${t.name}?`)) return;
    try {
      await api.delete(`/templates/${t._id}`);
      toast.success("Template deleted");
      load();
    } catch (err) { fail(err); }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Permission templates</h2>
        <button onClick={() => setForm(empty)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700">
          <Plus size={16} /> New template
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((t) => (
          <div key={t._id} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-start justify-between">
              <div>
                <h3 className="font-medium text-slate-900">{t.name}</h3>
                <p className="text-xs text-slate-500">{t.visibility === "all" ? "Sees all leads" : "Sees assigned leads only"}</p>
              </div>
              <div className="flex">
                <button title="Edit" onClick={() => setForm(t)} className="rounded-md p-2 text-slate-500 hover:bg-slate-100"><Pencil size={16} /></button>
                <button title="Delete" onClick={() => remove(t)} className="rounded-md p-2 text-red-500 hover:bg-red-50"><Trash2 size={16} /></button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(labels).map(([key, label]) => (
                <span key={key} className={`rounded-full px-2 py-1 text-xs ${t.permissions[key] ? "bg-emerald-50 text-emerald-700" : "bg-slate-50 text-slate-400 line-through"}`}>
                  {label}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {form && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={save} className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-6">
            <h2 className="text-lg font-semibold">{form._id ? "Edit template" : "New template"}</h2>
            <input className={input} placeholder="Template name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <select className={input} value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value })}>
              <option value="assigned">Assigned leads only</option>
              <option value="all">All leads</option>
            </select>
            {Object.entries(labels).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between text-sm text-slate-700">
                {label}
                <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={!!form.permissions[key]}
                  onChange={(e) => setForm({ ...form, permissions: { ...form.permissions, [key]: e.target.checked } })} />
              </label>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setForm(null)} className="rounded-lg px-4 py-2 text-sm text-slate-600">Cancel</button>
              <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}