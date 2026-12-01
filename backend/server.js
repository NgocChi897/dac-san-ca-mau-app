require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { initMySql, getPool } = require("./mysqlDb");
const { JWT_SECRET, requireUser, requireAdmin } = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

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

app.get("/api/tin-tuc", async (req, res) => {
  const [rows] = await getPool().query("SELECT * FROM tin_tuc ORDER BY ma_tin_tuc DESC");
  res.json(rows.map(mapNewsRow));
});

// ==================== AUTH ROUTES (F15, F16, F18) ====================
app.post("/api/auth/register", async (req, res) => {
  const { ho_ten, email, mat_khau } = req.body;
  if (!ho_ten || !email || !mat_khau) {
    return res.status(400).json({ error: "Vui lòng nhập đầy đủ họ tên, email và mật khẩu." });
  }
  const cleanEmail = email.trim().toLowerCase();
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
  const user = { ma_nguoi_dung: result.insertId, ho_ten: ho_ten.trim(), email: cleanEmail };
  const token = jwt.sign({ id: user.ma_nguoi_dung, email: user.email, ho_ten: user.ho_ten, role: "user" }, JWT_SECRET, { expiresIn: "7d" });
  res.status(201).json({ token, user });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, mat_khau } = req.body;
  if (!email || !mat_khau) return res.status(400).json({ error: "Vui lòng nhập email và mật khẩu." });
  const [rows] = await getPool().query("SELECT * FROM nguoi_dung WHERE LOWER(email) = ?", [email.trim().toLowerCase()]);
  const user = rows[0];
  if (!user || !bcrypt.compareSync(mat_khau, user.mat_khau)) {
    return res.status(401).json({ error: "Email hoặc mật khẩu không đúng." });
  }
  const token = jwt.sign({ id: user.ma_nguoi_dung, email: user.email, ho_ten: user.ho_ten, role: "user" }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { ma_nguoi_dung: user.ma_nguoi_dung, ho_ten: user.ho_ten, email: user.email } });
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

app.post("/api/admin/tin-tuc", requireAdmin, async (req, res) => {
  const { tieu_de, noi_dung, hinh_anh, danh_muc_tin, relatedProductIds } = req.body;
  if (!tieu_de || !noi_dung) return res.status(400).json({ error: "Thiếu tiêu đề hoặc nội dung bài viết." });
  const [result] = await getPool().query(
    "INSERT INTO tin_tuc (ma_qtv, tieu_de, danh_muc_tin, hinh_anh, noi_dung, related_product_ids) VALUES (?, ?, ?, ?, ?, ?)",
    [req.admin.id, tieu_de.trim(), danh_muc_tin || "Đặc sản", hinh_anh || "/images/tin_tuc_le_hoi.jpg", noi_dung.trim(), JSON.stringify(Array.isArray(relatedProductIds) ? relatedProductIds : [])]
  );
  const [rows] = await getPool().query("SELECT * FROM tin_tuc WHERE ma_tin_tuc = ?", [result.insertId]);
  res.status(201).json(mapNewsRow(rows[0]));
});

app.put("/api/admin/tin-tuc/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [existing] = await pool.query("SELECT * FROM tin_tuc WHERE ma_tin_tuc = ?", [id]);
  if (!existing.length) return res.status(404).json({ error: "Không tìm thấy bài viết." });
  const cur = mapNewsRow(existing[0]);
  const { tieu_de, noi_dung, hinh_anh, danh_muc_tin, relatedProductIds } = req.body;
  await pool.query(
    "UPDATE tin_tuc SET tieu_de = ?, noi_dung = ?, hinh_anh = ?, danh_muc_tin = ?, related_product_ids = ? WHERE ma_tin_tuc = ?",
    [
      tieu_de !== undefined ? tieu_de.trim() : cur.tieu_de,
      noi_dung !== undefined ? noi_dung.trim() : cur.noi_dung,
      hinh_anh !== undefined ? hinh_anh : cur.hinh_anh,
      danh_muc_tin !== undefined ? danh_muc_tin : cur.danh_muc_tin,
      JSON.stringify(Array.isArray(relatedProductIds) ? relatedProductIds : cur.relatedProductIds),
      id,
    ]
  );
  const [rows] = await pool.query("SELECT * FROM tin_tuc WHERE ma_tin_tuc = ?", [id]);
  res.json(mapNewsRow(rows[0]));
});

app.delete("/api/admin/tin-tuc/:id", requireAdmin, async (req, res) => {
  await getPool().query("DELETE FROM tin_tuc WHERE ma_tin_tuc = ?", [Number(req.params.id)]);
  res.json({ message: "Đã xóa bài viết." });
});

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
