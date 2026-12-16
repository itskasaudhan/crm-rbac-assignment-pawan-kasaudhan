import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { can } from "../middleware/permission.js";
import * as c from "../controllers/leads.js";

const router = Router();
router.use(auth);

router.get("/", can("canView"), c.getLeads);
router.get("/export", can("canExport"), c.exportLeads);
router.get("/assignees", can("canAssign"), c.getAssignees);
router.get("/:id", can("canView"), c.getLead);
router.post("/", can("canCreate"), c.createLead);
router.patch("/:id", can("canEdit"), c.updateLead);
router.patch("/:id/assign", can("canAssign"), c.assignLead);
router.delete("/:id", can("canDelete"), c.deleteLead);

export default router;