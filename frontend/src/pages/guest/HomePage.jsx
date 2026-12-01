import { Icon } from "../../components/Icons";
import { BrandLogo } from "../../components/BrandLogo";
import { UserAvatar } from "../../components/UserAvatar";
import { formatDate } from "../../api/apiClient";

export function HomePage({
  user,
  searchText,
  setSearchText,
  categories,
  specialties,
  news,
  isFav,
  toggleFavorite,
  openDetail,
  openNewsDetail,
  setActiveCat,
  setPage,
}) {
  return (
    <div>
      <div className="hero-banner" style={{ backgroundImage: "url(/images/banner_datmui.png)" }}>
        <div className="hero-overlay" />
        <div className="hero-top">
          <BrandLogo size={62} />
          <div style={{ display: "flex", gap: 8 }}>
            <button className="icon-circle" title="Thông báo" onClick={() => setPage("news")}>
              <Icon name="bell" size={17} />
              <span className="notif-dot" />
            </button>
            <button className="icon-circle" title={user ? "Hồ sơ cá nhân" : "Đăng nhập"} onClick={() => setPage(user ? "profile" : "login")}>
              <UserAvatar user={user} size={17} circleSize={30} />
            </button>
          </div>
        </div>

        <div className="hero-caption-wrap">
          <div className="hero-caption">
            Cà Mau<br />
            – Đất Mũi quê hương,<br />
            điểm đến hấp dẫn!
          </div>
          <div className="hero-dots">
            <span className="active" />
            <span />
            <span />
            <span />
          </div>
        </div>

        <svg className="hero-wave" viewBox="0 0 430 22" preserveAspectRatio="none">
          <path d="M0,18 Q110,2 215,12 T430,8 L430,22 L0,22 Z" fill="#e6f2e4" />
        </svg>
      </div>

      <div className="search-wrap">
        <Icon name="search" size={16} color="var(--muted)" />
        <input
          placeholder="Tìm kiếm đặc sản Cà Mau..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && setPage("explore")}
        />
        <button className="btn-search-circle" aria-label="Tìm" onClick={() => setPage("explore")}><Icon name="search" size={15} /></button>
      </div>

      <div className="sec-head">
        <div className="sec-title"><Icon name="star" size={16} color="#f59e0b" filled /> Danh mục nổi bật</div>
        <button className="sec-link" onClick={() => { setActiveCat("all"); setPage("explore"); }}>Xem tất cả &gt;</button>
      </div>
      <div className="cat-strip">
        {categories.slice(0, 5).map((c) => (
          <div key={c.ma_danh_muc} className="cat-card" onClick={() => { setActiveCat(String(c.ma_danh_muc)); setPage("explore"); }}>
            <img src={c.hinh_anh} alt={c.ten_danh_muc} />
            <span>{c.ten_ngan || c.ten_danh_muc}</span>
          </div>
        ))}
      </div>

      <div className="sec-head">
        <div className="sec-title">🔥 Đặc sản tiêu biểu</div>
        <button className="sec-link" onClick={() => setPage("explore")}>Xem tất cả &gt;</button>
      </div>
      <div className="home-prod-strip">
        {specialties.slice(0, 4).map((it) => (
          <div key={it.ma_dac_san} className="prod-card">
            <div className="prod-img-wrap">
              <img src={it.hinh_anh} alt={it.ten_dac_san} onClick={() => openDetail(it.ma_dac_san)} style={{ cursor: "pointer" }} />
              <button className={`fav-dot ${isFav(it.ma_dac_san) ? "active" : ""}`} onClick={() => toggleFavorite(it.ma_dac_san)}>
                {isFav(it.ma_dac_san) ? "♥" : "♡"}
              </button>
            </div>
            <div className="prod-body">
              <div>
                <div className="prod-name">{it.ten_dac_san}</div>
                <div className="prod-rating">
                  ★ {it.so_sao_tb || 4.8} <span>({it.so_luot_danh_gia || "1.2k"} đánh giá)</span>
                </div>
              </div>
              <div style={{ marginTop: 6 }}>
                <button className="btn-detail-pill" style={{ width: "100%", padding: "6px 8px" }} onClick={() => openDetail(it.ma_dac_san)}>
                  Xem chi tiết →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="promo-card">
        <img src="/images/banner_song_nuoc.png" alt="Cà Mau" />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: "var(--green-dark)" }}>Cà Mau – Vùng đất trù phú, đậm đà bản sắc</div>
          <p style={{ fontSize: 11, color: "var(--muted)", margin: "4px 0 8px", lineHeight: 1.35 }}>
            Cà Mau không chỉ nổi tiếng với rừng ngập mặn, Mũi Cà Mau mà còn là thiên đường của những đặc sản độc đáo...
          </p>
          <div style={{ textAlign: "right" }}>
            <button className="btn-green-pill" onClick={() => setPage("explore")}>Khám phá thêm &gt;</button>
          </div>
        </div>
      </div>

      <div className="sec-head">
        <div className="sec-title"><Icon name="news" size={16} color="var(--green-main)" /> Tin tức &amp; Sự kiện</div>
        <button className="sec-link" onClick={() => setPage("news")}>Xem tất cả &gt;</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, padding: "0 14px 12px" }}>
        {news.slice(0, 3).map((n) => (
          <div key={n.ma_tin_tuc} className="prod-card" style={{ cursor: "pointer" }} onClick={() => openNewsDetail(n.ma_tin_tuc)}>
            <img src={n.hinh_anh} alt={n.tieu_de} style={{ width: "100%", height: 66, objectFit: "cover" }} />
            <div style={{ padding: 7 }}>
              <div style={{ fontSize: 11, fontWeight: 800, lineHeight: 1.25, color: "var(--ink)" }}>{n.tieu_de}</div>
              <div style={{ fontSize: 10, color: "var(--green-main)", marginTop: 4, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                <Icon name="calendar" size={11} /> {formatDate(n.ngay_dang)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
