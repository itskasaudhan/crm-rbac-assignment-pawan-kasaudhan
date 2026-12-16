import { isValidObjectId } from "mongoose";
import Lead from "../models/Lead.js";
import User from "../models/User.js";

export const scope = (user) => {
  const filter = { orgId: user.orgId };
  if (!user.isOwner && user.templateId?.visibility !== "all") filter.assignedTo = user._id;
  return filter;
};

const pick = (body = {}) => {
  const data = {};
  for (const key of ["name", "email", "phone", "status"])
    if (typeof body[key] === "string") data[key] = body[key];
  return data;
};

const notFound = (res) => res.status(404).json({ message: "Lead not found" });

export const getLeads = async (req, res) => {
  const filter = scope(req.user);
  const { search } = req.query;
  if (typeof search === "string" && search)
    filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  res.json(await Lead.find(filter));
};

export const getLead = async (req, res) => {
  if (!isValidObjectId(req.params.id)) return notFound(res);
  const lead = await Lead.findOne({ ...scope(req.user), _id: req.params.id });
  lead ? res.json(lead) : notFound(res);
};

export const createLead = async (req, res) => {
  const lead = await Lead.create({
    ...pick(req.body),
    orgId: req.user.orgId,
    assignedTo: req.user._id,
  });
  res.status(201).json(lead);
};

export const updateLead = async (req, res) => {
  if (!isValidObjectId(req.params.id)) return notFound(res);
  const lead = await Lead.findOneAndUpdate(
    { ...scope(req.user), _id: req.params.id },
    pick(req.body),
    { returnDocument: "after", runValidators: true }
  );
  lead ? res.json(lead) : notFound(res);
};

export const deleteLead = async (req, res) => {
  if (!isValidObjectId(req.params.id)) return notFound(res);
  const lead = await Lead.findOneAndDelete({ ...scope(req.user), _id: req.params.id });
  lead ? res.json({ message: "Lead deleted" }) : notFound(res);
};

export const assignLead = async (req, res) => {
  if (!isValidObjectId(req.params.id)) return notFound(res);
  const userId = req.body?.userId;
  if (userId !== null) {
    const valid = typeof userId === "string" && isValidObjectId(userId)
      && await User.exists({ _id: userId, orgId: req.user.orgId });
    if (!valid) return res.status(400).json({ message: "Invalid user" });
  }
  const lead = await Lead.findOneAndUpdate(
    { ...scope(req.user), _id: req.params.id },
    { assignedTo: userId },
    { returnDocument: "after" }
  );
  lead ? res.json(lead) : notFound(res);
};
const csvCell = (value) => {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text; // stops Excel running it as a formula
  return `"${text.replace(/"/g, '""')}"`;
};

export const exportLeads = async (req, res) => {
  const leads = await Lead.find(scope(req.user)).populate("assignedTo", "name");
  const rows = [
    ["Name", "Email", "Phone", "Status", "Assigned To"],
    ...leads.map((l) => [l.name, l.email, l.phone, l.status, l.assignedTo?.name]),
  ];
  res.attachment("leads.csv").send(rows.map((r) => r.map(csvCell).join(",")).join("\r\n"));
};
export const getAssignees = async (req, res) => {
  res.json(await User.find({ orgId: req.user.orgId }).select("name"));
};