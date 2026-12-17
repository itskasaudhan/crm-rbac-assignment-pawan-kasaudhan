export const can = (permission) => (req, res, next) => {
  if (req.user.isOwner) return next();

  const p = req.user.templateId?.permissions;
  if (p?.canView && p?.[permission]) return next();

  res.status(403).json({ message: "You don't have permission to do this" });
};