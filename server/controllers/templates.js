import { isValidObjectId } from "mongoose";
import Template from "../models/Template.js";
import User from "../models/User.js";

const KEYS = ["canView", "canCreate", "canEdit", "canDelete", "canExport", "canAssign"];

const pick = (body = {}) => {
  const data = {};
  if (typeof body.name === "string") data.name = body.name;
  if (["assigned", "all"].includes(body.visibility)) data.visibility = body.visibility;
  for (const key of KEYS)
    if (typeof body.permissions?.[key] === "boolean") data[`permissions.${key}`] = body.permissions[key];
  return data;
};

const fail = (res, err) => {
  if (err.code === 11000) return res.status(409).json({ message: "Template name already exists" });
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  throw err;
};

export const getTemplates = async (req, res) => {
  res.json(await Template.find({ orgId: req.user.orgId }));
};

export const createTemplate = async (req, res) => {
  try {
    const template = await Template.create({ ...pick(req.body), orgId: req.user.orgId });
    res.status(201).json(template);
  } catch (err) {
    fail(res, err);
  }
};

export const updateTemplate = async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json({ message: "Template not found" });
  try {
    const template = await Template.findOneAndUpdate(
      { _id: req.params.id, orgId: req.user.orgId },
      pick(req.body),
      { returnDocument: "after", runValidators: true }
    );
    template ? res.json(template) : res.status(404).json({ message: "Template not found" });
  } catch (err) {
    fail(res, err);
  }
};

export const deleteTemplate = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) return res.status(404).json({ message: "Template not found" });
  if (await User.exists({ templateId: id, orgId: req.user.orgId }))
    return res.status(409).json({ message: "Template is assigned to users" });
  const template = await Template.findOneAndDelete({ _id: id, orgId: req.user.orgId });
  template ? res.json({ message: "Template deleted" }) : res.status(404).json({ message: "Template not found" });
};