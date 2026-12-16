import jwt from "jsonwebtoken";
import User from "../models/User.js";
import "../models/Template.js";

export const auth = async (req, res, next) => {
  let id;
  try {
    ({ id } = jwt.verify(req.cookies.token, process.env.JWT_SECRET));
  } catch {
    return res.status(401).json({ message: "Please log in" });
  }

  const user = await User.findById(id).populate("templateId");
  if (!user) return res.status(401).json({ message: "Please log in" });

  req.user = user;
  next();
};