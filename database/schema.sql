-- =============================================================
-- CƠ SỞ DỮ LIỆU: ỨNG DỤNG CUNG CẤP THÔNG TIN ĐẶC SẢN CÀ MAU
-- Hệ quản trị: PostgreSQL (Supabase) - 9 Bảng chuẩn hóa (3NF)
-- =============================================================

-- 1. Bảng danh_muc
CREATE TABLE IF NOT EXISTS danh_muc (
  ma_danh_muc SERIAL PRIMARY KEY,
  ten_danh_muc VARCHAR(100) NOT NULL UNIQUE,
  hinh_anh VARCHAR(255),
  mo_ta TEXT
);

-- 2. Bảng quan_tri_vien
CREATE TABLE IF NOT EXISTS quan_tri_vien (
  ma_qtv SERIAL PRIMARY KEY,
  ten_dang_nhap VARCHAR(50) NOT NULL UNIQUE,
  mat_khau VARCHAR(255) NOT NULL,
  ho_ten VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE,
  trang_thai SMALLINT NOT NULL DEFAULT 1
);

-- 3. Bảng nguoi_dung (Khách du lịch - F15, F16, F17)
CREATE TABLE IF NOT EXISTS nguoi_dung (
  ma_nguoi_dung SERIAL PRIMARY KEY,
  ho_ten VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  mat_khau VARCHAR(255) NOT NULL,
  ngay_tao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Bảng dac_san
CREATE TABLE IF NOT EXISTS dac_san (
  ma_dac_san SERIAL PRIMARY KEY,
  ma_danh_muc INT NOT NULL REFERENCES danh_muc(ma_danh_muc) ON DELETE RESTRICT,
  ma_qtv INT REFERENCES quan_tri_vien(ma_qtv) ON DELETE SET NULL,
  ten_dac_san VARCHAR(150) NOT NULL,
  hinh_anh VARCHAR(255),
  mo_ta TEXT,
  nguon_goc TEXT,
  dac_diem TEXT,
  thanh_phan TEXT,
  cach_che_bien TEXT,
  cach_su_dung TEXT,
  bao_quan TEXT,
  gia_tham_khao VARCHAR(100),
  ngay_cap_nhat TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. Bảng dia_diem_ban (F07, F08)
CREATE TABLE IF NOT EXISTS dia_diem_ban (
  ma_dia_diem SERIAL PRIMARY KEY,
  ten_co_so VARCHAR(150) NOT NULL,
  dia_chi VARCHAR(255) NOT NULL,
  so_dien_thoai VARCHAR(20),
  gioi_thieu TEXT
);

-- 6. Bảng trung gian dac_san_dia_diem
CREATE TABLE IF NOT EXISTS dac_san_dia_diem (
  ma_lien_ket SERIAL PRIMARY KEY,
  ma_dac_san INT NOT NULL REFERENCES dac_san(ma_dac_san) ON DELETE CASCADE,
  ma_dia_diem INT NOT NULL REFERENCES dia_diem_ban(ma_dia_diem) ON DELETE CASCADE
);

-- 7. Bảng yeu_thich (F09, F10 - Bắt buộc đăng nhập)
CREATE TABLE IF NOT EXISTS yeu_thich (
  ma_yeu_thich SERIAL PRIMARY KEY,
  ma_dac_san INT NOT NULL REFERENCES dac_san(ma_dac_san) ON DELETE CASCADE,
  ma_nguoi_dung INT NOT NULL REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE CASCADE,
  ngay_luu TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (ma_dac_san, ma_nguoi_dung)
);

-- 8. Bảng tin_tuc (F12)
CREATE TABLE IF NOT EXISTS tin_tuc (
  ma_tin_tuc SERIAL PRIMARY KEY,
  ma_qtv INT REFERENCES quan_tri_vien(ma_qtv) ON DELETE SET NULL,
  tieu_de VARCHAR(200) NOT NULL,
  hinh_anh VARCHAR(255),
  noi_dung TEXT NOT NULL,
  ngay_dang TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. Bảng danh_gia (F14 - Bắt buộc đăng nhập)
CREATE TABLE IF NOT EXISTS danh_gia (
  ma_danh_gia SERIAL PRIMARY KEY,
  ma_dac_san INT NOT NULL REFERENCES dac_san(ma_dac_san) ON DELETE CASCADE,
  ma_nguoi_dung INT NOT NULL REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE CASCADE,
  so_sao SMALLINT NOT NULL CHECK (so_sao BETWEEN 1 AND 5),
  noi_dung TEXT NOT NULL,
  ngay_gui TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==================== DỮ LIỆU MẪU ====================
INSERT INTO danh_muc (ten_danh_muc, hinh_anh, mo_ta) VALUES
('Hải sản', '/images/cua_camau.jpg', 'Các loại hải sản tươi sống đặc trưng vùng biển Cà Mau'),
('Đồ khô', '/images/tom_kho.jpg', 'Tôm khô, cá khô phơi nắng tự nhiên'),
('Mắm', '/images/banner_camau.jpg', 'Mắm ba khía, mắm cá lóc truyền thống'),
('Mật ong', '/images/mat_ong.jpg', 'Mật ong hoa tràm rừng U Minh Hạ')
ON CONFLICT (ten_danh_muc) DO NOTHING;

INSERT INTO dia_diem_ban (ten_co_so, dia_chi, so_dien_thoai, gioi_thieu) VALUES
('Cơ sở Đặc sản Đất Mũi', 'Quốc lộ 1A, Thị trấn Năm Căn, Cà Mau', '0912 345 678', 'Chuyên cua biển Năm Căn và hải sản tươi sống'),
('Vựa Tôm Khô Rạch Gốc', 'Chợ Rạch Gốc, Huyện Ngọc Hiển, Cà Mau', '0939 112 233', 'Tôm khô đất tự nhiên và mắm ba khía'),
('Hợp tác xã Mật ong U Minh', 'Xã Nguyễn Phích, Huyện U Minh, Cà Mau', '0987 654 321', 'Mật ong rừng tràm U Minh nguyên chất')
ON CONFLICT DO NOTHING;
