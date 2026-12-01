require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const { initMySql, getPool, toSlug } = require("./mysqlDb");
const { JWT_SECRET, requireUser, requireAdmin } = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 5000;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const SMTP_USER = process.env.SMTP_USER || "ngongocchik24cdktkt2@gmail.com";
const SMTP_PASS = process.env.SMTP_PASS || "";
const EMAIL_WEBHOOK_URL = process.env.EMAIL_WEBHOOK_URL || "";

app.use(cors());
app.use(express.json({ limit: "8mb" }));

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function isStrongPassword(pw) {
  const s = String(pw || "");
  return s.length >= 6 && /[a-zA-Z]/.test(s) && /\d/.test(s);
}

function sanitizeUser(u) {
  if (!u) return null;
  return {
    ma_nguoi_dung: u.ma_nguoi_dung,
    ho_ten: u.ho_ten,
    email: u.email,
    so_dien_thoai: u.so_dien_thoai || "",
    avatar: u.avatar || "",
    ngay_tao: u.ngay_tao || null,
  };
}

function parseJsonArr(val, fallback = []) {
  if (Array.isArray(val)) return val;
  if (typeof val === "string" && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function mapSpecialtyRow(row) {
  return {
    ...row,
    hinh_anh_list: parseJsonArr(row.hinh_anh_list, row.hinh_anh ? [row.hinh_anh] : []),
    so_sao_tb: Number(row.so_sao_tb ?? 5.0),
  };
}

function mapNewsRow(row) {
  return {
    ...row,
    slug: row.slug || toSlug(row.tieu_de),
    tom_tat: row.tom_tat || "",
    tac_gia: row.tac_gia || "Ban biên tập Đất Mũi",
    luot_xem: Number(row.luot_xem ?? 0),
    trang_thai: row.trang_thai === undefined ? 1 : Number(row.trang_thai),
    noi_bat: Boolean(row.noi_bat),
    relatedProductIds: parseJsonArr(row.related_product_ids, []),
  };
}

// ==================== PUBLIC ROUTES (F01 - F08, F12, F13) ====================
app.get("/api/health", async (req, res) => {
  try {
    await getPool().query("SELECT 1");
    res.json({ status: "ok", db: "MySQL (dac_san_ca_mau)", app: "Đặc sản Cà Mau API" });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

app.get("/api/danh-muc", async (req, res) => {
  const [rows] = await getPool().query("SELECT * FROM danh_muc ORDER BY ma_danh_muc ASC");
  res.json(rows);
});

app.get("/api/dac-san", async (req, res) => {
  const { q, danh_muc } = req.query;
  let sql = `
    SELECT d.*, c.ten_danh_muc
    FROM dac_san d
    LEFT JOIN danh_muc c ON d.ma_danh_muc = c.ma_danh_muc
    WHERE 1=1
  `;
  const params = [];
  if (danh_muc && danh_muc !== "all") {
    sql += " AND d.ma_danh_muc = ?";
    params.push(Number(danh_muc));
  }
  if (q && q.trim()) {
    const kw = `%${q.trim()}%`;
    sql += " AND (d.ten_dac_san LIKE ? OR d.mo_ta LIKE ? OR d.nguon_goc LIKE ?)";
    params.push(kw, kw, kw);
  }
  sql += " ORDER BY d.ma_dac_san ASC";
  const [rows] = await getPool().query(sql, params);
  res.json(rows.map(mapSpecialtyRow));
});

app.get("/api/dac-san/:id", async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT d.*, c.ten_danh_muc
     FROM dac_san d
     LEFT JOIN danh_muc c ON d.ma_danh_muc = c.ma_danh_muc
     WHERE d.ma_dac_san = ?`,
    [id]
  );
  if (!rows.length) return res.status(404).json({ error: "Không tìm thấy đặc sản." });

  const [dia_diem] = await pool.query(
    `SELECT l.*
     FROM dia_diem_ban l
     INNER JOIN dac_san_dia_diem dl ON dl.ma_dia_diem = l.ma_dia_diem
     WHERE dl.ma_dac_san = ?
     ORDER BY l.ma_dia_diem ASC`,
    [id]
  );

  const [danh_gia] = await pool.query(
    `SELECT r.*, COALESCE(u.ho_ten, 'Khách du lịch') AS ten_nguoi_gui
     FROM danh_gia r
     LEFT JOIN nguoi_dung u ON u.ma_nguoi_dung = r.ma_nguoi_dung
     WHERE r.ma_dac_san = ?
     ORDER BY r.ma_danh_gia DESC`,
    [id]
  );

  res.json({
    ...mapSpecialtyRow(rows[0]),
    dia_diem,
    danh_gia,
  });
});

async function handleGetNewsList(req, res) {
  const { category, search } = req.query;
  const conditions = ["COALESCE(trang_thai, 1) = 1"];
  const params = [];
  if (category && category !== "Tất cả") {
    conditions.push("LOWER(danh_muc_tin) = ?");
    params.push(String(category).trim().toLowerCase());
  }
  if (search && String(search).trim()) {
    const q = `%${String(search).trim().toLowerCase()}%`;
    conditions.push("(LOWER(tieu_de) LIKE ? OR LOWER(COALESCE(tom_tat, '')) LIKE ? OR LOWER(noi_dung) LIKE ?)");
    params.push(q, q, q);
  }
  const [rows] = await getPool().query(
    `SELECT * FROM tin_tuc WHERE ${conditions.join(" AND ")} ORDER BY noi_bat DESC, ma_tin_tuc DESC`,
    params
  );
  res.json(rows.map(mapNewsRow));
}

async function handleGetNewsDetail(req, res) {
  const id = Number(req.params.id);
  const pool = getPool();
  await pool.query("UPDATE tin_tuc SET luot_xem = COALESCE(luot_xem, 0) + 1 WHERE ma_tin_tuc = ?", [id]);
  const [rows] = await pool.query("SELECT * FROM tin_tuc WHERE ma_tin_tuc = ?", [id]);
  if (!rows.length) return res.status(404).json({ error: "Không tìm thấy bài viết." });
  res.json(mapNewsRow(rows[0]));
}

app.get("/api/tin-tuc", handleGetNewsList);
app.get("/api/news", handleGetNewsList);
app.get("/api/tin-tuc/:id", handleGetNewsDetail);
app.get("/api/news/:id", handleGetNewsDetail);

// ==================== AUTH ROUTES (F15, F16, F18 + Google OAuth + OTP + Profile) ====================
app.post("/api/auth/register", async (req, res) => {
  const { ho_ten, email, mat_khau } = req.body;
  if (!ho_ten || !email || !mat_khau) {
    return res.status(400).json({ error: "Vui lòng nhập đầy đủ họ tên, email và mật khẩu." });
  }
  if (ho_ten.trim().length < 2) {
    return res.status(400).json({ error: "Họ và tên phải có ít nhất 2 ký tự." });
  }
  const cleanEmail = email.trim().toLowerCase();
  if (!isValidEmail(cleanEmail)) {
    return res.status(400).json({ error: "Định dạng email không hợp lệ." });
  }
  if (!isStrongPassword(mat_khau)) {
    return res.status(400).json({ error: "Mật khẩu phải từ 6 ký tự trở lên, bao gồm cả chữ và số." });
  }
  const pool = getPool();
  const [existing] = await pool.query("SELECT ma_nguoi_dung FROM nguoi_dung WHERE LOWER(email) = ?", [cleanEmail]);
  if (existing.length) {
    return res.status(400).json({ error: "Email này đã được đăng ký." });
  }
  const hash = bcrypt.hashSync(mat_khau, 10);
  const [result] = await pool.query(
    "INSERT INTO nguoi_dung (ho_ten, email, mat_khau) VALUES (?, ?, ?)",
    [ho_ten.trim(), cleanEmail, hash]
  );
  const [created] = await pool.query("SELECT * FROM nguoi_dung WHERE ma_nguoi_dung = ?", [result.insertId]);
  const user = sanitizeUser(created[0]);
  const token = jwt.sign({ id: user.ma_nguoi_dung, email: user.email, ho_ten: user.ho_ten, role: "user" }, JWT_SECRET, { expiresIn: "7d" });
  res.status(201).json({ token, user });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, mat_khau } = req.body;
  if (!email || !mat_khau) return res.status(400).json({ error: "Vui lòng nhập email và mật khẩu." });
  if (!isValidEmail(email)) return res.status(400).json({ error: "Định dạng email không hợp lệ." });
  const [rows] = await getPool().query("SELECT * FROM nguoi_dung WHERE LOWER(email) = ?", [email.trim().toLowerCase()]);
  const user = rows[0];
  if (!user || !bcrypt.compareSync(mat_khau, user.mat_khau)) {
    return res.status(401).json({ error: "Email hoặc mật khẩu không đúng." });
  }
  const safeUser = sanitizeUser(user);
  const token = jwt.sign({ id: safeUser.ma_nguoi_dung, email: safeUser.email, ho_ten: safeUser.ho_ten, role: "user" }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: safeUser });
});

app.post("/api/auth/google", async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ error: "Thiếu mã xác thực Google (credential)." });
    }
    const gRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!gRes.ok) {
      return res.status(401).json({ error: "Xác thực Google không hợp lệ hoặc đã hết hạn." });
    }
    const payload = await gRes.json();
    if (GOOGLE_CLIENT_ID && payload.aud !== GOOGLE_CLIENT_ID) {
      return res.status(401).json({ error: "Google Client ID không khớp." });
    }
    const cleanEmail = String(payload.email || "").trim().toLowerCase();
    if (!cleanEmail || payload.email_verified === "false") {
      return res.status(401).json({ error: "Tài khoản Google chưa xác minh email." });
    }
    const pool = getPool();
    const [rows] = await pool.query("SELECT * FROM nguoi_dung WHERE LOWER(email) = ?", [cleanEmail]);
    let userRow = rows[0];
    if (userRow) {
      await pool.query(
        "UPDATE nguoi_dung SET google_id = ?, avatar = COALESCE(NULLIF(avatar, ''), ?) WHERE ma_nguoi_dung = ?",
        [payload.sub, payload.picture || "", userRow.ma_nguoi_dung]
      );
      const [refreshed] = await pool.query("SELECT * FROM nguoi_dung WHERE ma_nguoi_dung = ?", [userRow.ma_nguoi_dung]);
      userRow = refreshed[0];
    } else {
      const randomPass = bcrypt.hashSync(Math.random().toString(36) + Date.now(), 10);
      const [ins] = await pool.query(
        "INSERT INTO nguoi_dung (ho_ten, email, mat_khau, avatar, google_id) VALUES (?, ?, ?, ?, ?)",
        [payload.name || cleanEmail.split("@")[0], cleanEmail, randomPass, payload.picture || "", payload.sub || ""]
      );
      const [created] = await pool.query("SELECT * FROM nguoi_dung WHERE ma_nguoi_dung = ?", [ins.insertId]);
      userRow = created[0];
    }
    const safeUser = sanitizeUser(userRow);
    const token = jwt.sign({ id: safeUser.ma_nguoi_dung, email: safeUser.email, ho_ten: safeUser.ho_ten, role: "user" }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: safeUser });
  } catch (err) {
    res.status(500).json({ error: "Lỗi xác thực Google OAuth: " + err.message });
  }
});

app.post("/api/auth/forgot-password", async (req, res) => {
  try {
    const cleanEmail = String(req.body.email || "").trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({ error: "Vui lòng nhập địa chỉ email hợp lệ." });
    }
    const pool = getPool();
    const [users] = await pool.query("SELECT ma_nguoi_dung, ho_ten FROM nguoi_dung WHERE LOWER(email) = ?", [cleanEmail]);
    if (!users.length) {
      return res.status(404).json({ error: "Không tìm thấy tài khoản với email này." });
    }
    if (!EMAIL_WEBHOOK_URL && !SMTP_PASS) {
      return res.status(503).json({
        error: `Máy chủ chưa cấu hình dịch vụ gửi email cho ${SMTP_USER}.`,
      });
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    await pool.query("UPDATE password_resets SET used = 1 WHERE LOWER(email) = ? AND used = 0", [cleanEmail]);
    await pool.query(
      "INSERT INTO password_resets (email, otp, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))",
      [cleanEmail, otp]
    );
    const subject = "Mã OTP khôi phục mật khẩu - Đặc sản Cà Mau";
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:20px;border:1px solid #d8e7d4;border-radius:12px;">
        <h2 style="color:#14532d;margin-top:0;">Khôi phục mật khẩu</h2>
        <p>Xin chào <strong>${users[0].ho_ten}</strong>,</p>
        <p>Mã xác thực (OTP) để đặt lại mật khẩu tài khoản của bạn là:</p>
        <div style="font-size:28px;font-weight:bold;letter-spacing:6px;color:#1b6b2f;background:#e8f5e9;padding:12px 18px;border-radius:8px;text-align:center;margin:16px 0;">
          ${otp}
        </div>
        <p style="font-size:13px;color:#5a705a;">Mã có hiệu lực trong <strong>10 phút</strong>. Vui lòng không chia sẻ mã này cho người khác.</p>
      </div>
    `;
    if (EMAIL_WEBHOOK_URL) {
      const hookRes = await fetch(EMAIL_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: cleanEmail, subject, html }),
      });
      if (!hookRes.ok) throw new Error(`Email webhook HTTP ${hookRes.status}`);
    } else {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      });
      await transporter.sendMail({
        from: `"Đất Mũi Vị Quê - Đặc sản Cà Mau" <${SMTP_USER}>`,
        to: cleanEmail,
        subject,
        html,
      });
    }
    res.json({ message: `Đã gửi mã OTP khôi phục mật khẩu tới ${cleanEmail}.` });
  } catch (err) {
    res.status(500).json({ error: "Không thể gửi email OTP: " + err.message });
  }
});

app.post("/api/auth/reset-password", async (req, res) => {
  const cleanEmail = String(req.body.email || "").trim().toLowerCase();
  const otp = String(req.body.otp || "").trim();
  const mat_khau_moi = String(req.body.mat_khau_moi || "");
  if (!isValidEmail(cleanEmail) || !otp) {
    return res.status(400).json({ error: "Vui lòng nhập email và mã OTP." });
  }
  if (!isStrongPassword(mat_khau_moi)) {
    return res.status(400).json({ error: "Mật khẩu mới phải từ 6 ký tự trở lên, gồm cả chữ và số." });
  }
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT * FROM password_resets
     WHERE LOWER(email) = ? AND otp = ? AND used = 0 AND expires_at > NOW()
     ORDER BY id DESC LIMIT 1`,
    [cleanEmail, otp]
  );
  if (!rows.length) {
    return res.status(400).json({ error: "Mã OTP không đúng hoặc đã hết hạn." });
  }
  const hash = bcrypt.hashSync(mat_khau_moi, 10);
  await pool.query("UPDATE nguoi_dung SET mat_khau = ? WHERE LOWER(email) = ?", [hash, cleanEmail]);
  await pool.query("UPDATE password_resets SET used = 1 WHERE id = ?", [rows[0].id]);
  res.json({ message: "Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới." });
});

app.get("/api/auth/me", requireUser, async (req, res) => {
  const [rows] = await getPool().query("SELECT * FROM nguoi_dung WHERE ma_nguoi_dung = ?", [req.user.id]);
  if (!rows.length) return res.status(404).json({ error: "Không tìm thấy người dùng." });
  res.json({ user: sanitizeUser(rows[0]) });
});

app.put("/api/auth/profile", requireUser, async (req, res) => {
  const { ho_ten, so_dien_thoai, avatar } = req.body;
  if (!ho_ten || ho_ten.trim().length < 2) {
    return res.status(400).json({ error: "Họ và tên phải có ít nhất 2 ký tự." });
  }
  if (so_dien_thoai && !/^[0-9+\s.-]{8,15}$/.test(so_dien_thoai.trim())) {
    return res.status(400).json({ error: "Số điện thoại không hợp lệ (8–15 chữ số)." });
  }
  const pool = getPool();
  await pool.query(
    "UPDATE nguoi_dung SET ho_ten = ?, so_dien_thoai = ?, avatar = ? WHERE ma_nguoi_dung = ?",
    [ho_ten.trim(), (so_dien_thoai || "").trim(), (avatar || "").trim(), req.user.id]
  );
  const [rows] = await pool.query("SELECT * FROM nguoi_dung WHERE ma_nguoi_dung = ?", [req.user.id]);
  res.json({ message: "Cập nhật hồ sơ thành công.", user: sanitizeUser(rows[0]) });
});

app.put("/api/auth/change-password", requireUser, async (req, res) => {
  const { mat_khau_cu, mat_khau_moi } = req.body;
  if (!mat_khau_cu || !mat_khau_moi) {
    return res.status(400).json({ error: "Vui lòng nhập mật khẩu hiện tại và mật khẩu mới." });
  }
  if (!isStrongPassword(mat_khau_moi)) {
    return res.status(400).json({ error: "Mật khẩu mới phải từ 6 ký tự trở lên, gồm cả chữ và số." });
  }
  const pool = getPool();
  const [rows] = await pool.query("SELECT * FROM nguoi_dung WHERE ma_nguoi_dung = ?", [req.user.id]);
  if (!rows.length || !bcrypt.compareSync(mat_khau_cu, rows[0].mat_khau)) {
    return res.status(400).json({ error: "Mật khẩu hiện tại không chính xác." });
  }
  const hash = bcrypt.hashSync(mat_khau_moi, 10);
  await pool.query("UPDATE nguoi_dung SET mat_khau = ? WHERE ma_nguoi_dung = ?", [hash, req.user.id]);
  res.json({ message: "Đổi mật khẩu thành công." });
});

app.post("/api/admin/login", async (req, res) => {
  const { ten_dang_nhap, mat_khau } = req.body;
  if (!ten_dang_nhap || !mat_khau) return res.status(400).json({ error: "Vui lòng nhập tên đăng nhập và mật khẩu." });
  const [rows] = await getPool().query("SELECT * FROM quan_tri_vien WHERE ten_dang_nhap = ?", [ten_dang_nhap.trim()]);
  const admin = rows[0];
  if (!admin || admin.trang_thai !== 1 || !bcrypt.compareSync(mat_khau, admin.mat_khau)) {
    return res.status(401).json({ error: "Tài khoản quản trị hoặc mật khẩu không đúng." });
  }
  const token = jwt.sign({ id: admin.ma_qtv, ten_dang_nhap: admin.ten_dang_nhap, ho_ten: admin.ho_ten, role: "admin" }, JWT_SECRET, { expiresIn: "1d" });
  res.json({ token, admin: { ma_qtv: admin.ma_qtv, ten_dang_nhap: admin.ten_dang_nhap, ho_ten: admin.ho_ten } });
});

// ==================== CUSTOMER FAVORITES & REVIEWS (F09, F10, F14) ====================
app.get("/api/yeu-thich", requireUser, async (req, res) => {
  const [rows] = await getPool().query(
    `SELECT y.ma_yeu_thich, y.ngay_luu, d.*, c.ten_danh_muc
     FROM yeu_thich y
     INNER JOIN dac_san d ON d.ma_dac_san = y.ma_dac_san
     LEFT JOIN danh_muc c ON c.ma_danh_muc = d.ma_danh_muc
     WHERE y.ma_nguoi_dung = ?
     ORDER BY y.ma_yeu_thich DESC`,
    [req.user.id]
  );
  res.json(rows.map(mapSpecialtyRow));
});

app.post("/api/yeu-thich", requireUser, async (req, res) => {
  const { ma_dac_san } = req.body;
  if (!ma_dac_san) return res.status(400).json({ error: "Thiếu mã đặc sản." });
  const pool = getPool();
  const [existing] = await pool.query(
    "SELECT * FROM yeu_thich WHERE ma_nguoi_dung = ? AND ma_dac_san = ?",
    [req.user.id, Number(ma_dac_san)]
  );
  if (existing.length) return res.json(existing[0]);
  const [result] = await pool.query(
    "INSERT INTO yeu_thich (ma_dac_san, ma_nguoi_dung) VALUES (?, ?)",
    [Number(ma_dac_san), req.user.id]
  );
  res.status(201).json({ ma_yeu_thich: result.insertId, ma_dac_san: Number(ma_dac_san), ma_nguoi_dung: req.user.id });
});

app.delete("/api/yeu-thich/:ma_dac_san", requireUser, async (req, res) => {
  await getPool().query(
    "DELETE FROM yeu_thich WHERE ma_nguoi_dung = ? AND ma_dac_san = ?",
    [req.user.id, Number(req.params.ma_dac_san)]
  );
  res.json({ message: "Đã bỏ khỏi danh sách yêu thích." });
});

async function recalcProductRating(pool, productId) {
  const [revs] = await pool.query("SELECT AVG(so_sao) AS avg_star FROM danh_gia WHERE ma_dac_san = ?", [productId]);
  const avg = revs[0]?.avg_star ? Number(Number(revs[0].avg_star).toFixed(1)) : 5.0;
  await pool.query("UPDATE dac_san SET so_sao_tb = ? WHERE ma_dac_san = ?", [avg, productId]);
}

app.post("/api/danh-gia", requireUser, async (req, res) => {
  const { ma_dac_san, so_sao, noi_dung } = req.body;
  if (!ma_dac_san || !so_sao || !noi_dung) {
    return res.status(400).json({ error: "Vui lòng nhập đầy đủ số sao và nội dung đánh giá." });
  }
  const pool = getPool();
  const [result] = await pool.query(
    "INSERT INTO danh_gia (ma_dac_san, ma_nguoi_dung, so_sao, noi_dung) VALUES (?, ?, ?, ?)",
    [Number(ma_dac_san), req.user.id, Number(so_sao), noi_dung.trim()]
  );
  await recalcProductRating(pool, Number(ma_dac_san));
  res.status(201).json({
    ma_danh_gia: result.insertId,
    ma_dac_san: Number(ma_dac_san),
    ma_nguoi_dung: req.user.id,
    so_sao: Number(so_sao),
    noi_dung: noi_dung.trim(),
    ten_nguoi_gui: req.user.ho_ten,
    ngay_gui: new Date().toISOString(),
  });
});

// ==================== ADMIN ROUTES (F19, F20) ====================
app.get("/api/admin/overview", requireAdmin, async (req, res) => {
  const pool = getPool();
  const [specs] = await pool.query(
    `SELECT d.*, c.ten_danh_muc
     FROM dac_san d
     LEFT JOIN danh_muc c ON c.ma_danh_muc = d.ma_danh_muc
     ORDER BY d.ma_dac_san ASC`
  );
  const [cats] = await pool.query("SELECT * FROM danh_muc ORDER BY ma_danh_muc ASC");
  const [locs] = await pool.query("SELECT * FROM dia_diem_ban ORDER BY ma_dia_diem ASC");
  const [links] = await pool.query("SELECT * FROM dac_san_dia_diem ORDER BY ma_lien_ket ASC");
  const [newsRows] = await pool.query("SELECT * FROM tin_tuc ORDER BY ma_tin_tuc DESC");
  const [reviews] = await pool.query(
    `SELECT r.*, COALESCE(u.ho_ten, 'Khách') AS ten_nguoi_gui, COALESCE(d.ten_dac_san, '') AS ten_dac_san
     FROM danh_gia r
     LEFT JOIN nguoi_dung u ON u.ma_nguoi_dung = r.ma_nguoi_dung
     LEFT JOIN dac_san d ON d.ma_dac_san = r.ma_dac_san
     ORDER BY r.ma_danh_gia DESC`
  );

  const dac_san = specs.map((d) => ({
    ...mapSpecialtyRow(d),
    locationIds: links.filter((x) => x.ma_dac_san === d.ma_dac_san).map((x) => x.ma_dia_diem),
  }));

  res.json({
    kpi: {
      dac_san: dac_san.length,
      danh_muc: cats.length,
      dia_diem: locs.length,
      tin_tuc: newsRows.length,
      danh_gia: reviews.length,
    },
    dac_san,
    danh_muc: cats,
    dia_diem_ban: locs,
    dac_san_dia_diem: links,
    tin_tuc: newsRows.map(mapNewsRow),
    danh_gia: reviews,
  });
});

async function syncProductLocations(pool, productId, locationIds) {
  if (!Array.isArray(locationIds)) return;
  await pool.query("DELETE FROM dac_san_dia_diem WHERE ma_dac_san = ?", [productId]);
  for (const locId of locationIds) {
    await pool.query(
      "INSERT IGNORE INTO dac_san_dia_diem (ma_dac_san, ma_dia_diem) VALUES (?, ?)",
      [productId, Number(locId)]
    );
  }
}

app.post("/api/admin/dac-san", requireAdmin, async (req, res) => {
  const { ten_dac_san, ma_danh_muc, hinh_anh, hinh_anh_list, anh_che_bien, mo_ta, nguon_goc, dac_diem, thanh_phan, cach_che_bien, cach_su_dung, bao_quan, gia_tham_khao, locationIds } = req.body;
  if (!ten_dac_san || !ma_danh_muc) return res.status(400).json({ error: "Thiếu tên đặc sản hoặc danh mục." });

  const pool = getPool();
  const imgArr = Array.isArray(hinh_anh_list) && hinh_anh_list.length ? hinh_anh_list : [hinh_anh || "/images/cua_camau.jpg"];
  const mainImg = hinh_anh || imgArr[0];
  const [result] = await pool.query(
    `INSERT INTO dac_san (
      ma_danh_muc, ma_qtv, ten_dac_san, hinh_anh, hinh_anh_list, anh_che_bien,
      mo_ta, nguon_goc, dac_diem, thanh_phan, cach_che_bien, cach_su_dung, bao_quan, gia_tham_khao
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      Number(ma_danh_muc), req.admin.id, ten_dac_san.trim(), mainImg, JSON.stringify(imgArr),
      anh_che_bien || mainImg || "/images/cua_hap.jpg", mo_ta || "", nguon_goc || "Cà Mau",
      dac_diem || "", thanh_phan || "", cach_che_bien || "", cach_su_dung || "",
      bao_quan || "", gia_tham_khao || "Liên hệ",
    ]
  );
  await syncProductLocations(pool, result.insertId, locationIds);
  const [rows] = await pool.query("SELECT * FROM dac_san WHERE ma_dac_san = ?", [result.insertId]);
  res.status(201).json(mapSpecialtyRow(rows[0]));
});

app.put("/api/admin/dac-san/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [existing] = await pool.query("SELECT * FROM dac_san WHERE ma_dac_san = ?", [id]);
  if (!existing.length) return res.status(404).json({ error: "Không tìm thấy đặc sản." });
  const cur = mapSpecialtyRow(existing[0]);

  const { ten_dac_san, ma_danh_muc, hinh_anh, hinh_anh_list, anh_che_bien, mo_ta, nguon_goc, dac_diem, thanh_phan, cach_che_bien, cach_su_dung, bao_quan, gia_tham_khao, locationIds } = req.body;
  const imgArr = Array.isArray(hinh_anh_list) ? hinh_anh_list : cur.hinh_anh_list;
  const mainImg = hinh_anh !== undefined ? hinh_anh : (imgArr[0] || cur.hinh_anh);

  await pool.query(
    `UPDATE dac_san SET
      ten_dac_san = ?, ma_danh_muc = ?, hinh_anh = ?, hinh_anh_list = ?, anh_che_bien = ?,
      mo_ta = ?, nguon_goc = ?, dac_diem = ?, thanh_phan = ?, cach_che_bien = ?,
      cach_su_dung = ?, bao_quan = ?, gia_tham_khao = ?
     WHERE ma_dac_san = ?`,
    [
      ten_dac_san !== undefined ? ten_dac_san.trim() : cur.ten_dac_san,
      ma_danh_muc !== undefined ? Number(ma_danh_muc) : cur.ma_danh_muc,
      mainImg,
      JSON.stringify(imgArr),
      anh_che_bien !== undefined ? anh_che_bien : cur.anh_che_bien,
      mo_ta !== undefined ? mo_ta : cur.mo_ta,
      nguon_goc !== undefined ? nguon_goc : cur.nguon_goc,
      dac_diem !== undefined ? dac_diem : cur.dac_diem,
      thanh_phan !== undefined ? thanh_phan : cur.thanh_phan,
      cach_che_bien !== undefined ? cach_che_bien : cur.cach_che_bien,
      cach_su_dung !== undefined ? cach_su_dung : cur.cach_su_dung,
      bao_quan !== undefined ? bao_quan : cur.bao_quan,
      gia_tham_khao !== undefined ? gia_tham_khao : cur.gia_tham_khao,
      id,
    ]
  );
  await syncProductLocations(pool, id, locationIds);
  const [rows] = await pool.query("SELECT * FROM dac_san WHERE ma_dac_san = ?", [id]);
  res.json(mapSpecialtyRow(rows[0]));
});

app.delete("/api/admin/dac-san/:id", requireAdmin, async (req, res) => {
  await getPool().query("DELETE FROM dac_san WHERE ma_dac_san = ?", [Number(req.params.id)]);
  res.json({ message: "Đã xóa đặc sản." });
});

app.post("/api/admin/danh-muc", requireAdmin, async (req, res) => {
  const { ten_danh_muc, mo_ta, hinh_anh, icon } = req.body;
  if (!ten_danh_muc) return res.status(400).json({ error: "Thiếu tên danh mục." });
  const pool = getPool();
  const [dup] = await pool.query("SELECT ma_danh_muc FROM danh_muc WHERE LOWER(ten_danh_muc) = ?", [ten_danh_muc.trim().toLowerCase()]);
  if (dup.length) return res.status(400).json({ error: "Tên danh mục đã tồn tại." });
  const [result] = await pool.query(
    "INSERT INTO danh_muc (ten_danh_muc, ten_ngan, icon, hinh_anh, mo_ta) VALUES (?, ?, ?, ?, ?)",
    [ten_danh_muc.trim(), ten_danh_muc.trim(), icon || "🍽️", hinh_anh || "/images/cua_camau.jpg", mo_ta || ""]
  );
  const [rows] = await pool.query("SELECT * FROM danh_muc WHERE ma_danh_muc = ?", [result.insertId]);
  res.status(201).json(rows[0]);
});

app.put("/api/admin/danh-muc/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [existing] = await pool.query("SELECT * FROM danh_muc WHERE ma_danh_muc = ?", [id]);
  if (!existing.length) return res.status(404).json({ error: "Không tìm thấy danh mục." });
  const cur = existing[0];
  const { ten_danh_muc, mo_ta, hinh_anh, icon } = req.body;
  await pool.query(
    "UPDATE danh_muc SET ten_danh_muc = ?, ten_ngan = ?, mo_ta = ?, hinh_anh = ?, icon = ? WHERE ma_danh_muc = ?",
    [
      ten_danh_muc !== undefined ? ten_danh_muc.trim() : cur.ten_danh_muc,
      ten_danh_muc !== undefined ? ten_danh_muc.trim() : cur.ten_ngan,
      mo_ta !== undefined ? mo_ta : cur.mo_ta,
      hinh_anh !== undefined ? hinh_anh : cur.hinh_anh,
      icon !== undefined ? icon : cur.icon,
      id,
    ]
  );
  const [rows] = await pool.query("SELECT * FROM danh_muc WHERE ma_danh_muc = ?", [id]);
  res.json(rows[0]);
});

app.delete("/api/admin/danh-muc/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [linked] = await pool.query("SELECT ma_dac_san FROM dac_san WHERE ma_danh_muc = ? LIMIT 1", [id]);
  if (linked.length) return res.status(400).json({ error: "Danh mục đang có đặc sản liên kết, không thể xóa." });
  await pool.query("DELETE FROM danh_muc WHERE ma_danh_muc = ?", [id]);
  res.json({ message: "Đã xóa danh mục." });
});

app.post("/api/admin/dia-diem", requireAdmin, async (req, res) => {
  const { ten_co_so, dia_chi, so_dien_thoai, gio_mo_cua, gioi_thieu, hinh_anh } = req.body;
  if (!ten_co_so || !dia_chi) return res.status(400).json({ error: "Thiếu tên cơ sở hoặc địa chỉ." });
  const [result] = await getPool().query(
    "INSERT INTO dia_diem_ban (ten_co_so, dia_chi, so_dien_thoai, gio_mo_cua, hinh_anh, gioi_thieu) VALUES (?, ?, ?, ?, ?, ?)",
    [ten_co_so.trim(), dia_chi.trim(), so_dien_thoai || "", gio_mo_cua || "7:00 – 21:00", hinh_anh || "/images/cua_hang_camau.jpg", gioi_thieu || ""]
  );
  const [rows] = await getPool().query("SELECT * FROM dia_diem_ban WHERE ma_dia_diem = ?", [result.insertId]);
  res.status(201).json(rows[0]);
});

app.put("/api/admin/dia-diem/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [existing] = await pool.query("SELECT * FROM dia_diem_ban WHERE ma_dia_diem = ?", [id]);
  if (!existing.length) return res.status(404).json({ error: "Không tìm thấy địa điểm." });
  const cur = existing[0];
  const { ten_co_so, dia_chi, so_dien_thoai, gio_mo_cua, gioi_thieu, hinh_anh } = req.body;
  await pool.query(
    "UPDATE dia_diem_ban SET ten_co_so = ?, dia_chi = ?, so_dien_thoai = ?, gio_mo_cua = ?, gioi_thieu = ?, hinh_anh = ? WHERE ma_dia_diem = ?",
    [
      ten_co_so !== undefined ? ten_co_so.trim() : cur.ten_co_so,
      dia_chi !== undefined ? dia_chi.trim() : cur.dia_chi,
      so_dien_thoai !== undefined ? so_dien_thoai : cur.so_dien_thoai,
      gio_mo_cua !== undefined ? gio_mo_cua : cur.gio_mo_cua,
      gioi_thieu !== undefined ? gioi_thieu : cur.gioi_thieu,
      hinh_anh !== undefined ? hinh_anh : cur.hinh_anh,
      id,
    ]
  );
  const [rows] = await pool.query("SELECT * FROM dia_diem_ban WHERE ma_dia_diem = ?", [id]);
  res.json(rows[0]);
});

app.delete("/api/admin/dia-diem/:id", requireAdmin, async (req, res) => {
  await getPool().query("DELETE FROM dia_diem_ban WHERE ma_dia_diem = ?", [Number(req.params.id)]);
  res.json({ message: "Đã xóa địa điểm bán." });
});

async function handleCreateNews(req, res) {
  const {
    tieu_de, tom_tat, noi_dung, hinh_anh, danh_muc_tin,
    tac_gia, thoi_gian_doc, noi_bat, trang_thai, relatedProductIds,
  } = req.body;
  if (!tieu_de || !noi_dung) return res.status(400).json({ error: "Thiếu tiêu đề hoặc nội dung bài viết." });
  const cleanTitle = tieu_de.trim();
  const [result] = await getPool().query(
    `INSERT INTO tin_tuc
      (ma_qtv, tieu_de, slug, tom_tat, danh_muc_tin, tac_gia, thoi_gian_doc, noi_bat, trang_thai, hinh_anh, noi_dung, related_product_ids)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.admin.id,
      cleanTitle,
      toSlug(cleanTitle),
      (tom_tat || "").trim(),
      danh_muc_tin || "Đặc sản",
      (tac_gia || "Ban biên tập Đất Mũi").trim(),
      (thoi_gian_doc || "4 phút đọc").trim(),
      noi_bat ? 1 : 0,
      trang_thai === undefined ? 1 : Number(trang_thai),
      hinh_anh || "/images/tin_tuc_le_hoi.jpg",
      noi_dung.trim(),
      JSON.stringify(Array.isArray(relatedProductIds) ? relatedProductIds : []),
    ]
  );
  const [rows] = await getPool().query("SELECT * FROM tin_tuc WHERE ma_tin_tuc = ?", [result.insertId]);
  res.status(201).json(mapNewsRow(rows[0]));
}

async function handleUpdateNews(req, res) {
  const id = Number(req.params.id);
  const pool = getPool();
  const [existing] = await pool.query("SELECT * FROM tin_tuc WHERE ma_tin_tuc = ?", [id]);
  if (!existing.length) return res.status(404).json({ error: "Không tìm thấy bài viết." });
  const cur = mapNewsRow(existing[0]);
  const {
    tieu_de, tom_tat, noi_dung, hinh_anh, danh_muc_tin,
    tac_gia, thoi_gian_doc, noi_bat, trang_thai, relatedProductIds,
  } = req.body;
  const nextTitle = tieu_de !== undefined ? tieu_de.trim() : cur.tieu_de;
  await pool.query(
    `UPDATE tin_tuc
     SET tieu_de = ?, slug = ?, tom_tat = ?, noi_dung = ?, hinh_anh = ?, danh_muc_tin = ?,
         tac_gia = ?, thoi_gian_doc = ?, noi_bat = ?, trang_thai = ?, related_product_ids = ?
     WHERE ma_tin_tuc = ?`,
    [
      nextTitle,
      toSlug(nextTitle),
      tom_tat !== undefined ? tom_tat.trim() : cur.tom_tat,
      noi_dung !== undefined ? noi_dung.trim() : cur.noi_dung,
      hinh_anh !== undefined ? hinh_anh : cur.hinh_anh,
      danh_muc_tin !== undefined ? danh_muc_tin : cur.danh_muc_tin,
      tac_gia !== undefined ? tac_gia.trim() : cur.tac_gia,
      thoi_gian_doc !== undefined ? thoi_gian_doc.trim() : cur.thoi_gian_doc,
      noi_bat !== undefined ? (noi_bat ? 1 : 0) : (cur.noi_bat ? 1 : 0),
      trang_thai !== undefined ? Number(trang_thai) : cur.trang_thai,
      JSON.stringify(Array.isArray(relatedProductIds) ? relatedProductIds : cur.relatedProductIds),
      id,
    ]
  );
  const [rows] = await pool.query("SELECT * FROM tin_tuc WHERE ma_tin_tuc = ?", [id]);
  res.json(mapNewsRow(rows[0]));
}

async function handleDeleteNews(req, res) {
  await getPool().query("DELETE FROM tin_tuc WHERE ma_tin_tuc = ?", [Number(req.params.id)]);
  res.json({ message: "Đã xóa bài viết." });
}

app.post("/api/admin/tin-tuc", requireAdmin, handleCreateNews);
app.post("/api/news", requireAdmin, handleCreateNews);
app.put("/api/admin/tin-tuc/:id", requireAdmin, handleUpdateNews);
app.put("/api/news/:id", requireAdmin, handleUpdateNews);
app.delete("/api/admin/tin-tuc/:id", requireAdmin, handleDeleteNews);
app.delete("/api/news/:id", requireAdmin, handleDeleteNews);

app.delete("/api/admin/danh-gia/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query("SELECT ma_dac_san FROM danh_gia WHERE ma_danh_gia = ?", [id]);
  await pool.query("DELETE FROM danh_gia WHERE ma_danh_gia = ?", [id]);
  if (rows.length) {
    await recalcProductRating(pool, rows[0].ma_dac_san);
  }
  res.json({ message: "Đã xóa đánh giá." });
});

initMySql()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend API (MySQL) dang chay tai http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Khong the ket noi MySQL:", err);
    process.exit(1);
  });
