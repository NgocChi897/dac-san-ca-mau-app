const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "local_db.json");

function createSeedData() {
  const adminPass = bcrypt.hashSync("admin123", 10);
  const userPass = bcrypt.hashSync("123456", 10);
  return {
    danh_muc: [
      { ma_danh_muc: 1, ten_danh_muc: "Hải sản", hinh_anh: "/images/cua_camau.jpg", mo_ta: "Hải sản tươi sống đặc trưng vùng biển Cà Mau" },
      { ma_danh_muc: 2, ten_danh_muc: "Đồ khô", hinh_anh: "/images/tom_kho.jpg", mo_ta: "Tôm khô, cá khô phơi nắng tự nhiên" },
      { ma_danh_muc: 3, ten_danh_muc: "Mắm", hinh_anh: "/images/banner_camau.jpg", mo_ta: "Mắm ba khía, mắm cá lóc truyền thống" },
      { ma_danh_muc: 4, ten_danh_muc: "Mật ong", hinh_anh: "/images/mat_ong.jpg", mo_ta: "Mật ong hoa tràm rừng U Minh Hạ" }
    ],
    quan_tri_vien: [
      { ma_qtv: 1, ten_dang_nhap: "admin", mat_khau: adminPass, ho_ten: "Quản trị viên Cà Mau", email: "admin@camau.vn", trang_thai: 1 }
    ],
    nguoi_dung: [
      { ma_nguoi_dung: 1, ho_ten: "Ngọc Chi", email: "ngocchi29122001@gmail.com", mat_khau: userPass, ngay_tao: "2026-11-29T08:00:00Z" }
    ],
    dia_diem_ban: [
      { ma_dia_diem: 1, ten_co_so: "Cơ sở Đặc sản Đất Mũi", dia_chi: "Quốc lộ 1A, Thị trấn Năm Căn, Cà Mau", so_dien_thoai: "0912 345 678", gioi_thieu: "Chuyên cua biển Năm Căn và hải sản tươi sống." },
      { ma_dia_diem: 2, ten_co_so: "Vựa Tôm Khô Rạch Gốc", dia_chi: "Chợ Rạch Gốc, Huyện Ngọc Hiển, Cà Mau", so_dien_thoai: "0939 112 233", gioi_thieu: "Tôm khô đất tự nhiên và mắm ba khía truyền thống." },
      { ma_dia_diem: 3, ten_co_so: "Hợp tác xã Mật ong U Minh", dia_chi: "Xã Nguyễn Phích, Huyện U Minh, Cà Mau", so_dien_thoai: "0987 654 321", gioi_thieu: "Mật ong rừng tràm U Minh Hạ nguyên chất." }
    ],
    dac_san: [
      {
        ma_dac_san: 1, ma_danh_muc: 1, ma_qtv: 1,
        ten_dac_san: "Cua biển Năm Căn",
        hinh_anh: "/images/cua_camau.jpg",
        mo_ta: "Cua biển Năm Căn nổi tiếng thịt chắc, ngọt thanh và gạch son béo ngậy.",
        nguon_goc: "Huyện Năm Căn, tỉnh Cà Mau",
        dac_diem: "Thịt chắc, càng to, gạch đầy và thơm béo tự nhiên.",
        thanh_phan: "Cua biển tươi sống, sả, gừng, muối ớt chanh.",
        cach_che_bien: "Rửa sạch cua, xếp sả dưới đáy nồi, hấp cùng bia hoặc nước dừa trong 15 phút.",
        cach_su_dung: "Dùng nóng kèm muối tiêu chanh hoặc muối ớt xanh.",
        bao_quan: "Giữ sống nơi thoáng mát 1-2 ngày hoặc cấp đông.",
        gia_tham_khao: "350.000 - 500.000đ/kg",
        ngay_cap_nhat: "2026-11-29T08:00:00Z"
      },
      {
        ma_dac_san: 2, ma_danh_muc: 2, ma_qtv: 1,
        ten_dac_san: "Tôm khô Rạch Gốc",
        hinh_anh: "/images/tom_kho.jpg",
        mo_ta: "Tôm đất tự nhiên đánh bắt tại Rạch Gốc, luộc và phơi nắng tự nhiên giữ trọn vị ngọt.",
        nguon_goc: "Thị trấn Rạch Gốc, Huyện Ngọc Hiển, Cà Mau",
        dac_diem: "Màu đỏ cam tự nhiên, thịt dai ngọt, không phẩm màu.",
        thanh_phan: "100% tôm đất thiên nhiên, muối hạt.",
        cach_che_bien: "Ngâm nước ấm 10 phút cho mềm trước khi nấu canh bầu, kho quẹt hoặc trộn gỏi xoài.",
        cach_su_dung: "Ăn liền cùng củ kiệu hoặc chế biến các món xào, nấu canh.",
        bao_quan: "Đựng trong hũ kín, để ngăn mát hoặc ngăn đông tủ lạnh.",
        gia_tham_khao: "900.000 - 1.200.000đ/kg",
        ngay_cap_nhat: "2026-11-29T08:00:00Z"
      },
      {
        ma_dac_san: 3, ma_danh_muc: 4, ma_qtv: 1,
        ten_dac_san: "Mật ong rừng U Minh",
        hinh_anh: "/images/mat_ong.jpg",
        mo_ta: "Mật ong hoa tràm nguyên chất khai thác theo nghề gác kèo ong truyền thống tại rừng U Minh Hạ.",
        nguon_goc: "Rừng tràm U Minh Hạ, tỉnh Cà Mau",
        dac_diem: "Màu vàng óng ánh, hương thơm hoa tràm đặc trưng, vị ngọt thanh không gắt.",
        thanh_phan: "100% mật ong hoa tràm tự nhiên.",
        cach_che_bien: "Pha 2 muỗng mật ong với nước ấm hoặc chanh tươi uống mỗi sáng.",
        cach_su_dung: "Uống trực tiếp, pha trà hoặc làm gia vị ướp món nướng.",
        bao_quan: "Đậy kín nắp trong chai thủy tinh, để nơi khô ráo tránh ánh nắng trực tiếp.",
        gia_tham_khao: "450.000 - 600.000đ/lít",
        ngay_cap_nhat: "2026-11-29T08:00:00Z"
      },
      {
        ma_dac_san: 4, ma_danh_muc: 3, ma_qtv: 1,
        ten_dac_san: "Mắm ba khía Rạch Gốc",
        hinh_anh: "/images/banner_camau.jpg",
        mo_ta: "Đặc sản dân dã trứ danh của người dân vùng ngập mặn Cà Mau.",
        nguon_goc: "Rạch Gốc, Huyện Ngọc Hiển, Cà Mau",
        dac_diem: "Vị mặn mà đặc trưng, thịt ba khía chắc và thơm.",
        thanh_phan: "Ba khía muối, tỏi, ớt, chanh, đường.",
        cach_che_bien: "Tách mai, rửa sơ, trộn đều với tỏi ớt băm nhuyễn, nước cốt chanh và đường vừa ăn.",
        cach_su_dung: "Ăn kèm cơm trắng, rau sống hoặc bún.",
        bao_quan: "Đậy kín trong hũ thủy tinh ở ngăn mát tủ lạnh.",
        gia_tham_khao: "150.000 - 200.000đ/hũ",
        ngay_cap_nhat: "2026-11-29T08:00:00Z"
      }
    ],
    dac_san_dia_diem: [
      { ma_lien_ket: 1, ma_dac_san: 1, ma_dia_diem: 1 },
      { ma_lien_ket: 2, ma_dac_san: 2, ma_dia_diem: 2 },
      { ma_lien_ket: 3, ma_dac_san: 3, ma_dia_diem: 3 },
      { ma_lien_ket: 4, ma_dac_san: 4, ma_dia_diem: 2 }
    ],
    yeu_thich: [
      { ma_yeu_thich: 1, ma_dac_san: 1, ma_nguoi_dung: 1, ngay_luu: "2026-11-29T09:00:00Z" }
    ],
    tin_tuc: [
      {
        ma_tin_tuc: 1, ma_qtv: 1,
        tieu_de: "Lễ hội Ẩm thực Cua Cà Mau 2026",
        hinh_anh: "/images/cua_camau.jpg",
        noi_dung: "Sự kiện giới thiệu hàng chục món ngon chế biến từ cua biển Năm Căn và các sản vật đặc trưng vùng Đất Mũi thu hút đông đảo du khách.",
        ngay_dang: "2026-11-25T08:00:00Z"
      },
      {
        ma_tin_tuc: 2, ma_qtv: 1,
        tieu_de: "Bí quyết chọn tôm khô Rạch Gốc ngon đúng chuẩn",
        hinh_anh: "/images/tom_kho.jpg",
        noi_dung: "Tôm khô ngon có màu đỏ cam tự nhiên, không quá sẫm, thân tôm săn chắc, khi ngửi có mùi thơm nhẹ đặc trưng của tôm biển phơi nắng.",
        ngay_dang: "2026-11-20T08:00:00Z"
      },
      {
        ma_tin_tuc: 3, ma_qtv: 1,
        tieu_de: "Khám phá nghề gác kèo ong rừng U Minh Hạ",
        hinh_anh: "/images/mat_ong.jpg",
        noi_dung: "Nghề gác kèo ong là di sản văn hóa phi vật thể độc đáo của người dân Cà Mau, tạo nên nguồn mật ong hoa tràm tinh khiết.",
        ngay_dang: "2026-11-15T08:00:00Z"
      }
    ],
    danh_gia: [
      { ma_danh_gia: 1, ma_dac_san: 1, ma_nguoi_dung: 1, so_sao: 5, noi_dung: "Cua chắc thịt, gạch rất béo và tươi ngon!", ngay_gui: "2026-11-29T09:15:00Z" }
    ]
  };
}

function readLocal() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), "utf-8");
    return seed;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function writeLocal(data) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function nextId(arr, key) {
  return arr.length ? Math.max(...arr.map(x => Number(x[key]) || 0)) + 1 : 1;
}

module.exports = { readLocal, writeLocal, nextId };
