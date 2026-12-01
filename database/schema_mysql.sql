-- =============================================================
-- CƠ SỞ DỮ LIỆU: ỨNG DỤNG CUNG CẤP THÔNG TIN ĐẶC SẢN CÀ MAU
-- Hệ quản trị: MySQL / MariaDB (XAMPP) - 9 Bảng chuẩn hóa (3NF)
-- =============================================================

CREATE DATABASE IF NOT EXISTS dac_san_ca_mau
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE dac_san_ca_mau;

-- 1. Bảng danh_muc
CREATE TABLE IF NOT EXISTS danh_muc (
  ma_danh_muc INT AUTO_INCREMENT PRIMARY KEY,
  ten_danh_muc VARCHAR(100) NOT NULL UNIQUE,
  ten_ngan VARCHAR(100),
  icon VARCHAR(20),
  hinh_anh VARCHAR(255),
  mo_ta TEXT
) ENGINE=InnoDB;

-- 2. Bảng quan_tri_vien
CREATE TABLE IF NOT EXISTS quan_tri_vien (
  ma_qtv INT AUTO_INCREMENT PRIMARY KEY,
  ten_dang_nhap VARCHAR(50) NOT NULL UNIQUE,
  mat_khau VARCHAR(255) NOT NULL,
  ho_ten VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE,
  trang_thai TINYINT NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- 3. Bảng nguoi_dung (Khách du lịch)
CREATE TABLE IF NOT EXISTS nguoi_dung (
  ma_nguoi_dung INT AUTO_INCREMENT PRIMARY KEY,
  ho_ten VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  mat_khau VARCHAR(255) NOT NULL,
  so_dien_thoai VARCHAR(30) NULL,
  avatar VARCHAR(500) NULL,
  google_id VARCHAR(100) NULL,
  ngay_tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3b. Bảng password_resets (Mã OTP khôi phục mật khẩu)
CREATE TABLE IF NOT EXISTS password_resets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL,
  otp VARCHAR(10) NOT NULL,
  expires_at DATETIME NOT NULL,
  used TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pr_email (email)
) ENGINE=InnoDB;

-- 4. Bảng dia_diem_ban
CREATE TABLE IF NOT EXISTS dia_diem_ban (
  ma_dia_diem INT AUTO_INCREMENT PRIMARY KEY,
  ten_co_so VARCHAR(150) NOT NULL,
  dia_chi VARCHAR(255) NOT NULL,
  so_dien_thoai VARCHAR(30),
  gio_mo_cua VARCHAR(50) DEFAULT '7:00 – 21:00',
  hinh_anh VARCHAR(255),
  gioi_thieu TEXT
) ENGINE=InnoDB;

-- 5. Bảng dac_san
CREATE TABLE IF NOT EXISTS dac_san (
  ma_dac_san INT AUTO_INCREMENT PRIMARY KEY,
  ma_danh_muc INT NOT NULL,
  ma_qtv INT NULL,
  ten_dac_san VARCHAR(150) NOT NULL,
  hinh_anh VARCHAR(255),
  hinh_anh_list JSON NULL,
  anh_che_bien VARCHAR(255),
  mo_ta TEXT,
  mo_ta_ngan VARCHAR(255),
  nguon_goc TEXT,
  dac_diem TEXT,
  thanh_phan TEXT,
  cach_che_bien TEXT,
  cach_su_dung TEXT,
  bao_quan TEXT,
  gia_tham_khao VARCHAR(100),
  so_sao_tb DECIMAL(3,1) NOT NULL DEFAULT 5.0,
  so_luot_danh_gia VARCHAR(30) DEFAULT '0',
  luot_xem VARCHAR(30) DEFAULT '1',
  ngay_cap_nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_dac_san_danh_muc FOREIGN KEY (ma_danh_muc) REFERENCES danh_muc(ma_danh_muc) ON DELETE RESTRICT,
  CONSTRAINT fk_dac_san_qtv FOREIGN KEY (ma_qtv) REFERENCES quan_tri_vien(ma_qtv) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 6. Bảng trung gian dac_san_dia_diem (Liên kết N-N Đặc sản & Địa điểm bán)
CREATE TABLE IF NOT EXISTS dac_san_dia_diem (
  ma_lien_ket INT AUTO_INCREMENT PRIMARY KEY,
  ma_dac_san INT NOT NULL,
  ma_dia_diem INT NOT NULL,
  UNIQUE KEY uq_ds_dd (ma_dac_san, ma_dia_diem),
  CONSTRAINT fk_dsdd_dac_san FOREIGN KEY (ma_dac_san) REFERENCES dac_san(ma_dac_san) ON DELETE CASCADE,
  CONSTRAINT fk_dsdd_dia_diem FOREIGN KEY (ma_dia_diem) REFERENCES dia_diem_ban(ma_dia_diem) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Bảng yeu_thich
CREATE TABLE IF NOT EXISTS yeu_thich (
  ma_yeu_thich INT AUTO_INCREMENT PRIMARY KEY,
  ma_dac_san INT NOT NULL,
  ma_nguoi_dung INT NOT NULL,
  ngay_luu DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_yt (ma_dac_san, ma_nguoi_dung),
  CONSTRAINT fk_yt_dac_san FOREIGN KEY (ma_dac_san) REFERENCES dac_san(ma_dac_san) ON DELETE CASCADE,
  CONSTRAINT fk_yt_nguoi_dung FOREIGN KEY (ma_nguoi_dung) REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Bảng tin_tuc
CREATE TABLE IF NOT EXISTS tin_tuc (
  ma_tin_tuc INT AUTO_INCREMENT PRIMARY KEY,
  ma_qtv INT NULL,
  tieu_de VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NULL,
  tom_tat TEXT NULL,
  danh_muc_tin VARCHAR(60) DEFAULT 'Đặc sản',
  tac_gia VARCHAR(100) DEFAULT 'Ban biên tập Đất Mũi',
  thoi_gian_doc VARCHAR(40) DEFAULT '4 phút đọc',
  luot_xem INT NOT NULL DEFAULT 0,
  noi_bat TINYINT(1) NOT NULL DEFAULT 0,
  trang_thai TINYINT(1) NOT NULL DEFAULT 1,
  hinh_anh MEDIUMTEXT,
  noi_dung LONGTEXT NOT NULL,
  related_product_ids JSON NULL,
  ngay_dang DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ngay_cap_nhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_tin_tuc_qtv FOREIGN KEY (ma_qtv) REFERENCES quan_tri_vien(ma_qtv) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 9. Bảng danh_gia
CREATE TABLE IF NOT EXISTS danh_gia (
  ma_danh_gia INT AUTO_INCREMENT PRIMARY KEY,
  ma_dac_san INT NOT NULL,
  ma_nguoi_dung INT NOT NULL,
  so_sao TINYINT NOT NULL,
  thoi_gian_hien_thi VARCHAR(60),
  noi_dung TEXT NOT NULL,
  ngay_gui DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_dg_dac_san FOREIGN KEY (ma_dac_san) REFERENCES dac_san(ma_dac_san) ON DELETE CASCADE,
  CONSTRAINT fk_dg_nguoi_dung FOREIGN KEY (ma_nguoi_dung) REFERENCES nguoi_dung(ma_nguoi_dung) ON DELETE CASCADE
) ENGINE=InnoDB;
