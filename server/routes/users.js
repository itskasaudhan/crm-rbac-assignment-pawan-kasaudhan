import { Router } from "express";
import { auth } from "../middleware/auth.js";
import * as c from "../controllers/users.js";

const router = Router();

router.use(auth, (req, res, next) =>
  req.user.isOwner ? next() : res.status(403).json({ message: "Owner only" })
);

router.get("/", c.getUsers);
router.patch("/:id/template", c.assignTemplate);

export default router;