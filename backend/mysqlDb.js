const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const { readLocal } = require("./db");

const MYSQL_HOST = process.env.MYSQL_HOST || "127.0.0.1";
const MYSQL_PORT = Number(process.env.MYSQL_PORT || 3306);
const MYSQL_USER = process.env.MYSQL_USER || "root";
const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD || "";
const MYSQL_DATABASE = process.env.MYSQL_DATABASE || "dac_san_ca_mau";
const USE_SSL = process.env.MYSQL_SSL === "true" || MYSQL_HOST.includes("tidbcloud.com");
const SSL_OPT = USE_SSL ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined;

let pool = null;

function toMysqlDatetime(iso) {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 19).replace("T", " ");
  return d.toISOString().slice(0, 19).replace("T", " ");
}

async function initMySql() {
  // 1. Ensure database exists
  const rootConn = await mysql.createConnection({
    host: MYSQL_HOST,
    port: MYSQL_PORT,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    ssl: SSL_OPT,
    multipleStatements: true,
  });
  const schemaPath = path.join(__dirname, "..", "database", "schema_mysql.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf-8");
  await rootConn.query(schemaSql);
  await rootConn.end();

  // 2. Create connection pool
  pool = mysql.createPool({
    host: MYSQL_HOST,
    port: MYSQL_PORT,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    ssl: SSL_OPT,
    waitForConnections: true,
    connectionLimit: 10,
    charset: "utf8mb4",
  });

  await ensureMigrations();

  // 3. Seed from local_db.json if tables are empty
  const [[{ cnt }]] = await pool.query("SELECT COUNT(*) AS cnt FROM danh_muc");
  if (cnt === 0) {
    const seed = readLocal();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      for (const c of seed.danh_muc || []) {
        await conn.query(
          "INSERT INTO danh_muc (ma_danh_muc, ten_danh_muc, ten_ngan, icon, hinh_anh, mo_ta) VALUES (?, ?, ?, ?, ?, ?)",
          [c.ma_danh_muc, c.ten_danh_muc, c.ten_ngan || c.ten_danh_muc, c.icon || "🍽️", c.hinh_anh || "", c.mo_ta || ""]
        );
      }

      for (const q of seed.quan_tri_vien || []) {
        await conn.query(
          "INSERT INTO quan_tri_vien (ma_qtv, ten_dang_nhap, mat_khau, ho_ten, email, trang_thai) VALUES (?, ?, ?, ?, ?, ?)",
          [q.ma_qtv, q.ten_dang_nhap, q.mat_khau, q.ho_ten, q.email, q.trang_thai ?? 1]
        );
      }

      for (const u of seed.nguoi_dung || []) {
        await conn.query(
          "INSERT INTO nguoi_dung (ma_nguoi_dung, ho_ten, email, mat_khau, ngay_tao) VALUES (?, ?, ?, ?, ?)",
          [u.ma_nguoi_dung, u.ho_ten, u.email, u.mat_khau, toMysqlDatetime(u.ngay_tao)]
        );
      }

      for (const l of seed.dia_diem_ban || []) {
        await conn.query(
          "INSERT INTO dia_diem_ban (ma_dia_diem, ten_co_so, dia_chi, so_dien_thoai, gio_mo_cua, hinh_anh, gioi_thieu) VALUES (?, ?, ?, ?, ?, ?, ?)",
          [l.ma_dia_diem, l.ten_co_so, l.dia_chi, l.so_dien_thoai || "", l.gio_mo_cua || "7:00 – 21:00", l.hinh_anh || "/images/cua_hang_camau.jpg", l.gioi_thieu || ""]
        );
      }

      for (const d of seed.dac_san || []) {
        const imgList = Array.isArray(d.hinh_anh_list) && d.hinh_anh_list.length ? d.hinh_anh_list : [d.hinh_anh || "/images/cua_camau.jpg"];
        await conn.query(
          `INSERT INTO dac_san (
            ma_dac_san, ma_danh_muc, ma_qtv, ten_dac_san, hinh_anh, hinh_anh_list, anh_che_bien,
            mo_ta, mo_ta_ngan, nguon_goc, dac_diem, thanh_phan, cach_che_bien, cach_su_dung,
            bao_quan, gia_tham_khao, so_sao_tb, so_luot_danh_gia, luot_xem, ngay_cap_nhat
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            d.ma_dac_san, d.ma_danh_muc, d.ma_qtv || 1, d.ten_dac_san, d.hinh_anh || imgList[0],
            JSON.stringify(imgList), d.anh_che_bien || d.hinh_anh || "", d.mo_ta || "", d.mo_ta_ngan || "",
            d.nguon_goc || "Cà Mau", d.dac_diem || "", d.thanh_phan || "", d.cach_che_bien || "",
            d.cach_su_dung || "", d.bao_quan || "", d.gia_tham_khao || "Liên hệ",
            Number(d.so_sao_tb || 4.8), String(d.so_luot_danh_gia || "0"), String(d.luot_xem || "1"),
            toMysqlDatetime(d.ngay_cap_nhat),
          ]
        );
      }

      for (const x of seed.dac_san_dia_diem || []) {
        await conn.query(
          "INSERT IGNORE INTO dac_san_dia_diem (ma_lien_ket, ma_dac_san, ma_dia_diem) VALUES (?, ?, ?)",
          [x.ma_lien_ket, x.ma_dac_san, x.ma_dia_diem]
        );
      }

      for (const y of seed.yeu_thich || []) {
        await conn.query(
          "INSERT IGNORE INTO yeu_thich (ma_yeu_thich, ma_dac_san, ma_nguoi_dung, ngay_luu) VALUES (?, ?, ?, ?)",
          [y.ma_yeu_thich, y.ma_dac_san, y.ma_nguoi_dung, toMysqlDatetime(y.ngay_luu)]
        );
      }

      for (const t of seed.tin_tuc || []) {
        const relIds = Array.isArray(t.relatedProductIds) ? t.relatedProductIds : [];
        await conn.query(
          `INSERT INTO tin_tuc (
            ma_tin_tuc, ma_qtv, tieu_de, danh_muc_tin, thoi_gian_doc, noi_bat,
            hinh_anh, noi_dung, related_product_ids, ngay_dang
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            t.ma_tin_tuc, t.ma_qtv || 1, t.tieu_de, t.danh_muc_tin || "Đặc sản",
            t.thoi_gian_doc || "4 phút đọc", t.noi_bat ? 1 : 0, t.hinh_anh || "",
            t.noi_dung || "", JSON.stringify(relIds), toMysqlDatetime(t.ngay_dang),
          ]
        );
      }

      for (const r of seed.danh_gia || []) {
        await conn.query(
          "INSERT INTO danh_gia (ma_danh_gia, ma_dac_san, ma_nguoi_dung, so_sao, thoi_gian_hien_thi, noi_dung, ngay_gui) VALUES (?, ?, ?, ?, ?, ?, ?)",
          [r.ma_danh_gia, r.ma_dac_san, r.ma_nguoi_dung, r.so_sao, r.thoi_gian_hien_thi || null, r.noi_dung, toMysqlDatetime(r.ngay_gui)]
        );
      }

      await conn.commit();
      console.log(`Da nap du lieu mau tu local_db.json vao MySQL (${MYSQL_DATABASE})`);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  return pool;
}

async function ensureColumn(tableName, columnName, columnDef) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [MYSQL_DATABASE, tableName, columnName]
  );
  if (rows[0].cnt === 0) {
    await pool.query(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef}`);
  }
}

function toSlug(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}

const RICH_NEWS_SEED = [
  {
    tieu_de: "Lễ hội Ẩm thực Cà Mau 2026: Hương vị miền đất mũi",
    danh_muc_tin: "Sự kiện",
    tac_gia: "Ban biên tập Đất Mũi",
    thoi_gian_doc: "5 phút đọc",
    noi_bat: 1,
    hinh_anh: "/images/tin_tuc_le_hoi.jpg",
    tom_tat: "Sự kiện văn hóa - ẩm thực quy tụ hơn 80 gian hàng đặc sản trứ danh vùng Đất Mũi, tôn vinh nghề truyền thống và quảng bá du lịch Cà Mau.",
    noi_dung:
      "Lễ hội Ẩm thực Cà Mau 2026 chính thức khai mạc tại Quảng trường Thanh Niên, thu hút hàng chục nghìn lượt du khách trong và ngoài nước đến tham quan, trải nghiệm.\n\nĐiểm nhấn của lễ hội năm nay là không gian trình diễn chế biến các món ngon từ cua biển Năm Căn, tôm khô Rạch Gốc, khô cá lóc U Minh và mắm ba khía truyền thống. Các nghệ nhân địa phương trực tiếp giới thiệu quy trình chọn nguyên liệu sạch và bí quyết giữ trọn hương vị tự nhiên.\n\nBên cạnh khu ẩm thực, du khách còn được thưởng thức đờn ca tài tử Nam Bộ, tham quan gian hàng sản phẩm OCOP đạt chuẩn 4-5 sao và tìm hiểu các tour du lịch sinh thái xuyên rừng ngập mặn Đất Mũi.",
    relatedProductIds: [1, 2],
  },
  {
    tieu_de: "Khám phá những món ngon đậm vị miền Tây tại Đất Mũi",
    danh_muc_tin: "Ẩm thực",
    tac_gia: "Minh Thư - Ẩm thực Cà Mau",
    thoi_gian_doc: "4 phút đọc",
    noi_bat: 0,
    hinh_anh: "/images/mam_ba_khia.jpg",
    tom_tat: "Từ mắm ba khía trộn tỏi ớt đến bánh tằm cay nóng hổi, ẩm thực Cà Mau luôn để lại dư vị khó quên trong lòng du khách phương xa.",
    noi_dung:
      "Nhắc đến ẩm thực Cà Mau, thực khách khó lòng bỏ qua vị mặn mà đặc trưng của mắm ba khía Rạch Gốc. Những con ba khía chắc thịt sống dưới tán rừng đước được muối theo công thức gia truyền, khi ăn chỉ cần trộn cùng tỏi, ớt, chanh và chút đường là đã dậy mùi thơm nức.\n\nBuổi sáng ở thành phố Cà Mau, tô bánh tằm cay nóng hổi với sợi bánh mềm dẻo chan nước sốt cà ri gà sánh mịn luôn là lựa chọn quen thuộc của người dân địa phương. Vị cay nhẹ kết hợp với rau sống tươi mát tạo nên nét hài hòa rất riêng.\n\nKết thúc hành trình khám phá, du khách có thể thưởng thức ly sinh tố dừa sáp dẻo béo hoặc chọn mua mật ong rừng U Minh làm quà biếu người thân.",
    relatedProductIds: [4, 5],
  },
  {
    tieu_de: "Bảo tồn rừng ngập mặn gắn liền phát triển đặc sản quê hương",
    danh_muc_tin: "Du lịch",
    tac_gia: "Trung tâm Xúc tiến Du lịch",
    thoi_gian_doc: "4 phút đọc",
    noi_bat: 0,
    hinh_anh: "/images/banner_song_nuoc.png",
    tom_tat: "Hệ sinh thái rừng đước Cà Mau không chỉ là lá chắn xanh bảo vệ bờ biển mà còn nuôi dưỡng nguồn hải sản tự nhiên quý giá.",
    noi_dung:
      "Vườn quốc gia Mũi Cà Mau sở hữu hệ sinh thái rừng ngập mặn rộng lớn bậc nhất cả nước, nơi giao thoa giữa hai dòng hải lưu Biển Đông và Biển Tây. Chính nguồn phù sa dồi dào này đã tạo nên môi trường sinh trưởng lý tưởng cho cua biển, tôm đất và cá kèo tự nhiên.\n\nHiện nay, nhiều hộ dân vùng Đất Mũi áp dụng mô hình nuôi tôm - cua sinh thái dưới tán rừng đước hoàn toàn không sử dụng hóa chất. Nhờ vậy, thịt cua Cà Mau luôn chắc ngọt, gạch béo bùi và đạt giá trị kinh tế cao.\n\nDu khách khi tham gia tour du lịch cộng đồng tại Đất Mũi có thể tự tay chèo xuồng len lỏi qua những rạch nhỏ, đặt lờ bắt ba khía và thưởng thức hải sản tươi sống ngay tại chòi lá giữa rừng.",
    relatedProductIds: [1, 7],
  },
  {
    tieu_de: "Đặc sản Cà Mau vươn xa thị trường trong nước và quốc tế",
    danh_muc_tin: "Đặc sản",
    tac_gia: "Ban biên tập Đất Mũi",
    thoi_gian_doc: "5 phút đọc",
    noi_bat: 0,
    hinh_anh: "/images/cho_hai_san.jpg",
    tom_tat: "Nhờ chuẩn hóa quy trình đóng gói hút chân không và truy xuất nguồn gốc, nhiều đặc sản Cà Mau đã có mặt tại các hệ thống siêu thị lớn.",
    noi_dung:
      "Trong những năm gần đây, các cơ sở sản xuất đặc sản tại Cà Mau đã đầu tư mạnh mẽ vào dây chuyền sấy năng lượng mặt trời, đóng gói hút chân không và tem truy xuất nguồn gốc QR.\n\nNhững sản phẩm chủ lực như tôm khô Rạch Gốc, khô cá lóc đồng, mật ong rừng U Minh Hạ không chỉ phục vụ khách du lịch mà còn được phân phối ổn định tại TP.HCM, Hà Nội và xuất khẩu sang nhiều thị trường khó tính.\n\nViệc xây dựng thương hiệu tập thể và nâng hạng sản phẩm OCOP giúp người tiêu dùng dễ dàng phân biệt đặc sản chính gốc Cà Mau, đảm bảo an toàn vệ sinh thực phẩm và giữ vững uy tín cho vùng đất cực Nam Tổ quốc.",
    relatedProductIds: [2, 3, 6],
  },
  {
    tieu_de: "Cẩm nang du lịch Mũi Cà Mau: Check-in cột mốc tọa độ quốc gia",
    danh_muc_tin: "Du lịch",
    tac_gia: "Hoàng Nam - Nhật ký Đất Mũi",
    thoi_gian_doc: "6 phút đọc",
    noi_bat: 0,
    hinh_anh: "/images/banner_datmui.png",
    tom_tat: "Hành trình về cực Nam Tổ quốc, tham quan Cột cờ Hà Nội tại Mũi Cà Mau và gợi ý lịch trình thưởng thức đặc sản trọn vẹn.",
    noi_dung:
      "Mũi Cà Mau (huyện Ngọc Hiển) là điểm cực Nam trên đất liền của Việt Nam, nơi du khách có thể ngắm mặt trời mọc ở Biển Đông và lặn ở Biển Tây ngay trong cùng một ngày.\n\nĐến đây, bạn đừng quên check-in tại Mốc tọa độ quốc gia GPS 0001, biểu tượng con tàu hướng ra biển lớn và Cột cờ Hà Nội uy nghi giữa rừng đước xanh thẳm.\n\nThời điểm lý tưởng nhất để du lịch Cà Mau là từ tháng 12 đến tháng 4 năm sau khi thời tiết khô ráo, nắng đẹp. Sau khi tham quan, hãy ghé chợ đêm Cà Mau hoặc các điểm bán đặc sản uy tín để chọn mua cua biển, tôm khô và mắm ba khía về làm quà.",
    relatedProductIds: [1, 2, 4],
  },
];

async function ensureMigrations() {
  await ensureColumn("nguoi_dung", "so_dien_thoai", "VARCHAR(30) NULL");
  await ensureColumn("nguoi_dung", "avatar", "VARCHAR(500) NULL");
  await ensureColumn("nguoi_dung", "google_id", "VARCHAR(100) NULL");
  await ensureColumn("tin_tuc", "slug", "VARCHAR(255) NULL");
  await ensureColumn("tin_tuc", "tom_tat", "TEXT NULL");
  await ensureColumn("tin_tuc", "tac_gia", "VARCHAR(100) DEFAULT 'Ban biên tập Đất Mũi'");
  await ensureColumn("tin_tuc", "luot_xem", "INT NOT NULL DEFAULT 0");
  await ensureColumn("tin_tuc", "trang_thai", "TINYINT(1) NOT NULL DEFAULT 1");
  await ensureColumn("tin_tuc", "ngay_cap_nhat", "DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP");
  await pool.query("ALTER TABLE tin_tuc MODIFY COLUMN noi_dung LONGTEXT NOT NULL");
  await pool.query("ALTER TABLE tin_tuc MODIFY COLUMN hinh_anh MEDIUMTEXT");

  // Enrich short seed articles and ensure at least 5 real articles exist
  const [existingNews] = await pool.query("SELECT ma_tin_tuc, tieu_de, noi_dung, tom_tat, slug FROM tin_tuc ORDER BY ma_tin_tuc ASC");
  for (let i = 0; i < existingNews.length; i++) {
    const row = existingNews[i];
    const seedMatch = RICH_NEWS_SEED[i];
    const needsEnrich = !row.tom_tat || !row.slug || String(row.noi_dung || "").length < 220;
    if (needsEnrich && seedMatch) {
      await pool.query(
        `UPDATE tin_tuc
         SET tieu_de = COALESCE(NULLIF(tieu_de, ''), ?),
             slug = ?,
             tom_tat = ?,
             noi_dung = ?,
             danh_muc_tin = ?,
             tac_gia = ?,
             thoi_gian_doc = ?,
             hinh_anh = COALESCE(NULLIF(hinh_anh, ''), ?),
             luot_xem = IF(luot_xem = 0, ?, luot_xem)
         WHERE ma_tin_tuc = ?`,
        [
          seedMatch.tieu_de,
          toSlug(row.tieu_de || seedMatch.tieu_de),
          seedMatch.tom_tat,
          seedMatch.noi_dung,
          seedMatch.danh_muc_tin,
          seedMatch.tac_gia,
          seedMatch.thoi_gian_doc,
          seedMatch.hinh_anh,
          120 + i * 35,
          row.ma_tin_tuc,
        ]
      );
    } else if (!row.slug) {
      await pool.query("UPDATE tin_tuc SET slug = ? WHERE ma_tin_tuc = ?", [toSlug(row.tieu_de), row.ma_tin_tuc]);
    }
  }
  if (existingNews.length < RICH_NEWS_SEED.length) {
    for (let i = existingNews.length; i < RICH_NEWS_SEED.length; i++) {
      const item = RICH_NEWS_SEED[i];
      await pool.query(
        `INSERT INTO tin_tuc
          (ma_qtv, tieu_de, slug, tom_tat, danh_muc_tin, tac_gia, thoi_gian_doc, luot_xem, noi_bat, trang_thai, hinh_anh, noi_dung, related_product_ids)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        [
          1,
          item.tieu_de,
          toSlug(item.tieu_de),
          item.tom_tat,
          item.danh_muc_tin,
          item.tac_gia,
          item.thoi_gian_doc,
          95 + i * 28,
          item.noi_bat,
          item.hinh_anh,
          item.noi_dung,
          JSON.stringify(item.relatedProductIds),
        ]
      );
    }
  }
}

function getPool() {
  if (!pool) throw new Error("MySQL pool chưa được khởi tạo.");
  return pool;
}

module.exports = { initMySql, getPool, toMysqlDatetime, ensureMigrations, toSlug };
