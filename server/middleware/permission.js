export const can = (permission) => (req, res, next) => {
  if (req.user.isOwner || req.user.templateId?.permissions?.[permission]) return next();
  res.status(403).json({ message: "You don't have permission to do this" });
};