import { isValidObjectId } from "mongoose";
import User from "../models/User.js";
import Template from "../models/Template.js";

export const getUsers = async (req, res) => {
  res.json(await User.find({ orgId: req.user.orgId }).populate("templateId", "name"));
};

export const assignTemplate = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) return res.status(404).json({ message: "User not found" });

  const templateId = req.body?.templateId;
  if (templateId !== null) {
    const valid = typeof templateId === "string" && isValidObjectId(templateId)
      && await Template.exists({ _id: templateId, orgId: req.user.orgId });
    if (!valid) return res.status(400).json({ message: "Invalid template" });
  }

  const user = await User.findOneAndUpdate(
    { _id: id, orgId: req.user.orgId, isOwner: false },
    { templateId },
    { returnDocument: "after" }
  ).populate("templateId", "name");

  user ? res.json(user) : res.status(404).json({ message: "User not found" });
};