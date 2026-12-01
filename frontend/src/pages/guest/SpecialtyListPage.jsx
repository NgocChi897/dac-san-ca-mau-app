import { Icon } from "../../components/Icons";
import { BrandLogo } from "../../components/BrandLogo";
import { CAT_ICONS } from "../../api/apiClient";

export function SpecialtyListPage({
  searchText,
  setSearchText,
  categories,
  activeCat,
  setActiveCat,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
  filteredSpecs,
  isFav,
  toggleFavorite,
  openDetail,
  setPage,
}) {
  return (
    <div>
      <div className="scenic-sub-header" style={{ backgroundImage: "url(/images/banner_song_nuoc.png)" }}>
        <div className="scenic-sub-overlay" />
        <div className="scenic-sub-inner">
          <div className="sub-top-bar">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button className="icon-circle" onClick={() => setPage("home")}><Icon name="chevLeft" size={18} /></button>
              <BrandLogo size={40} />
            </div>
            <button className="icon-circle" style={{ background: "#fee2e2", color: "#dc2626" }} onClick={() => setPage("fav")}>
              <Icon name="heart" size={16} filled />
            </button>
          </div>
          <h1 style={{ fontSize: 19, fontWeight: 900, color: "var(--green-dark)" }}>Danh sách đặc sản Cà Mau</h1>
          <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>Khám phá những đặc sản đặc trưng của vùng Đất Mũi</p>
        </div>
      </div>

      <div className="search-wrap" style={{ marginTop: 8 }}>
        <Icon name="search" size={16} color="var(--muted)" />
        <input placeholder="Tìm kiếm đặc sản theo tên..." value={searchText} onChange={(e) => setSearchText(e.target.value)} />
        <button className="btn-search" onClick={() => {}}>Tìm</button>
      </div>

      <div className="pill-row">
        <button className={`pill-btn ${activeCat === "all" ? "active" : ""}`} onClick={() => setActiveCat("all")}>
          <span>🦀</span> Tất cả
        </button>
        {categories.slice(0, 4).map((c) => (
          <button
            key={c.ma_danh_muc}
            className={`pill-btn ${String(activeCat) === String(c.ma_danh_muc) ? "active" : ""}`}
            onClick={() => setActiveCat(String(c.ma_danh_muc))}
          >
            <span>{c.icon || CAT_ICONS[c.ten_danh_muc] || "🍽️"}</span> {c.ten_danh_muc}
          </button>
        ))}
      </div>

      <div className="toolbar-row">
        <select className="tool-select" value={activeCat} onChange={(e) => setActiveCat(e.target.value)}>
          <option value="all">Lọc theo: Tất cả</option>
          {categories.map((c) => (
            <option key={c.ma_danh_muc} value={String(c.ma_danh_muc)}>{c.ten_danh_muc}</option>
          ))}
        </select>

        <select className="tool-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="popular">⇅ Sắp xếp: Phổ biến nhất</option>
          <option value="rating">★ Đánh giá cao nhất</option>
          <option value="priceAsc">↑ Giá tăng dần</option>
          <option value="priceDesc">↓ Giá giảm dần</option>
        </select>

        <div className="view-toggle">
          <button className={viewMode === "grid" ? "active" : ""} onClick={() => setViewMode("grid")} title="Lưới"><Icon name="grid" size={15} /></button>
          <button className={viewMode === "list" ? "active" : ""} onClick={() => setViewMode("list")} title="Danh sách"><Icon name="list" size={15} /></button>
        </div>
      </div>

      <div className={viewMode === "grid" ? "prod-grid" : "prod-list"}>
        {filteredSpecs.map((it) => (
          <div key={it.ma_dac_san} className={`prod-card ${viewMode === "list" ? "list-mode" : ""}`}>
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
                  ★ {it.so_sao_tb || 4.8} <span>({it.so_luot_danh_gia || "980"} đánh giá)</span>
                </div>
              </div>
              <div className="prod-footer">
                <span className="prod-price">{it.gia_tham_khao}</span>
                <button className="btn-detail-pill" onClick={() => openDetail(it.ma_dac_san)}>Xem chi tiết →</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
