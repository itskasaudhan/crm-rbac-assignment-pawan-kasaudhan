import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as c from "../controllers/templates.js";

const router = Router();

router.use(auth, (req, res, next) =>
  req.user.isOwner ? next() : res.status(403).json({ message: "Owner only" })
);

router.get("/", c.getTemplates);
router.post("/", c.createTemplate);
router.patch("/:id", c.updateTemplate);
router.delete("/:id", c.deleteTemplate);

export default router;