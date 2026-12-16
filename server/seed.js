import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import Organisation from "./models/Organisation.js";
import Template from "./models/Template.js";
import User from "./models/User.js";
import Lead from "./models/Lead.js";

async function createOrg(name, domain) {
  if (await Organisation.exists({ name })) return console.log(`${name} already exists`);

  const { _id: orgId } = await Organisation.create({ name });
  const password = await bcrypt.hash("password123", 10);

  const junior = await Template.create({ orgId, name: "Junior Caller",
    permissions: { canView: true, canEdit: true } });
  const senior = await Template.create({ orgId, name: "Senior Caller",
    permissions: { canView: true, canCreate: true, canEdit: true } });
  const manager = await Template.create({ orgId, name: "Manager", visibility: "all",
    permissions: { canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true, canAssign: true } });

  await User.create({ orgId, password, name: "Owner", email: `owner@${domain}`, isOwner: true });
  await User.create({ orgId, password, name: "Manager", email: `manager@${domain}`, templateId: manager._id });
  const s = await User.create({ orgId, password, name: "Senior", email: `senior@${domain}`, templateId: senior._id });
  const j = await User.create({ orgId, password, name: "Junior", email: `junior@${domain}`, templateId: junior._id });

  await Lead.create({ orgId, name: "Rahul", assignedTo: j._id });
  await Lead.create({ orgId, name: "Priya", assignedTo: s._id });
  await Lead.create({ orgId, name: "Amit" });

  console.log(`${name} created`);
}

await connectDB();
await createOrg("ABC Realty", "abc.com");
await createOrg("XYZ Corp", "xyz.com");
await mongoose.disconnect();