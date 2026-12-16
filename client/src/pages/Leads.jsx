import { useCallback, useEffect, useState } from "react";
import { Download, Pencil, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api";

const statuses = ["new", "contacted", "won", "lost"];
const empty = { name: "", email: "", phone: "", status: "new" };
const input = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500";
const fail = (err) => toast.error(err.response?.data?.message || "Something went wrong");

export default function Leads({ user }) {
  const can = (key) => user.isOwner || user.templateId?.permissions?.[key];
  const [leads, setLeads] = useState([]);
  const [people, setPeople] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null);

  const load = useCallback(
    () => api.get("/leads", { params: { search } }).then((r) => setLeads(r.data)).catch(fail),
    [search]
  );

  const allowedToView = can("canView");
  const allowedToAssign = can("canAssign");

  useEffect(() => {
    if (allowedToView) load();
  }, [load, allowedToView]);

  useEffect(() => {
    if (allowedToAssign) api.get("/leads/assignees").then((r) => setPeople(r.data)).catch(fail);
  }, [allowedToAssign]);

  const save = async (e) => {
    e.preventDefault();
    const { _id, name, email, phone, status } = form;
    try {
      if (_id) await api.patch(`/leads/${_id}`, { name, email, phone, status });
      else await api.post("/leads", { name, email, phone, status });
      toast.success("Lead saved");
      setForm(null);
      load();
    } catch (err) { fail(err); }
  };

  const remove = async (lead) => {
    if (!window.confirm(`Delete ${lead.name}?`)) return;
    try {
      await api.delete(`/leads/${lead._id}`);
      toast.success("Lead deleted");
      load();
    } catch (err) { fail(err); }
  };

  const assign = async (lead, userId) => {
    try {
      await api.patch(`/leads/${lead._id}/assign`, { userId: userId || null });
      toast.success("Lead assigned");
      load();
    } catch (err) { fail(err); }
  };

  const exportCsv = async () => {
    try {
      const res = await api.get("/leads/export", { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "leads.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url));
    } catch { toast.error("Export failed"); }
  };

  if (!allowedToView)
    return <p className="text-slate-500">You don't have permission to view leads.</p>;

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <input className={`${input} pl-9`} placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {can("canExport") && (
          <button onClick={exportCsv} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm">
            <Download size={16} /> Export
          </button>
        )}
        {can("canCreate") && (
          <button onClick={() => setForm(empty)} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm text-white hover:bg-indigo-700">
            <Plus size={16} /> Add lead
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              {["Name", "Email", "Phone", "Status", "Assigned to", ""].map((h, i) => (
                <th key={i} className="px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map((lead) => (
              <tr key={lead._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{lead.name}</td>
                <td className="px-4 py-3 text-slate-600">{lead.email || "—"}</td>
                <td className="px-4 py-3 text-slate-600">{lead.phone || "—"}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-indigo-50 px-2 py-1 text-xs capitalize text-indigo-700">{lead.status}</span>
                </td>
                <td className="px-4 py-3">
                  {allowedToAssign ? (
                    <select className={input} value={lead.assignedTo || ""} onChange={(e) => assign(lead, e.target.value)}>
                      <option value="">Unassigned</option>
                      {people.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                    </select>
                  ) : !lead.assignedTo ? "Unassigned" : lead.assignedTo === user._id ? "You" : "Team member"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    {can("canEdit") && (
                      <button title="Edit" onClick={() => setForm({ ...empty, ...lead })} className="rounded-md p-2 text-slate-500 hover:bg-slate-100"><Pencil size={16} /></button>
                    )}
                    {can("canDelete") && (
                      <button title="Delete" onClick={() => remove(lead)} className="rounded-md p-2 text-red-500 hover:bg-red-50"><Trash2 size={16} /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!leads.length && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">No leads found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={save} className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-6">
            <h2 className="text-lg font-semibold">{form._id ? "Edit lead" : "Add lead"}</h2>
            <input className={input} placeholder="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className={input} placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className={input} placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <select className={`${input} capitalize`} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {statuses.map((s) => <option key={s}>{s}</option>)}
            </select>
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