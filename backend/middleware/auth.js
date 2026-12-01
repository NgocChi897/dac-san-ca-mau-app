const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "dac_san_ca_mau_secret_2026";

function requireUser(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Vui lòng đăng nhập để thực hiện chức năng này." });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== "user") return res.status(403).json({ error: "Tài khoản không có quyền." });
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: "Phiên đăng nhập hết hạn, vui lòng đăng nhập lại." });
  }
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Vui lòng đăng nhập quản trị." });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== "admin") return res.status(403).json({ error: "Không có quyền quản trị." });
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ error: "Phiên quản trị hết hạn." });
  }
}

module.exports = { JWT_SECRET, requireUser, requireAdmin };
