import { Icon } from "../../components/Icons";
import { formatDate } from "../../api/apiClient";

export function NewsPage({
  newsSearch,
  setNewsSearch,
  newsCat,
  setNewsCat,
  filteredNews,
  specialties,
  openDetail,
  setPage,
  showToast,
}) {
  const featuredNews = filteredNews.find((x) => x.noi_bat) || filteredNews[0];
  const otherNews = filteredNews.filter((x) => x !== featuredNews);

  return (
    <div>
      <div style={{ padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", borderBottom: "1px solid var(--border)" }}>
        <button className="icon-circle" onClick={() => setPage("home")}><Icon name="chevLeft" size={18} /></button>
        <h1 style={{ fontSize: 17, fontWeight: 900, color: "var(--green-dark)" }}>Tin tức &amp; Bài viết</h1>
        <button className="icon-circle" onClick={() => showToast("Đã lưu mục tin tức")}><Icon name="bookmark" size={16} /></button>
      </div>

      <div className="search-wrap" style={{ marginTop: 12 }}>
        <Icon name="search" size={16} color="var(--muted)" />
        <input placeholder="Tìm kiếm tin tức, ẩm thực, du lịch..." value={newsSearch} onChange={(e) => setNewsSearch(e.target.value)} />
      </div>

      <div className="pill-row">
        {["Tất cả", "Ẩm thực", "Đặc sản", "Du lịch", "Sự kiện"].map((cat) => (
          <button key={cat} className={`pill-btn ${newsCat === cat ? "active" : ""}`} onClick={() => setNewsCat(cat)}>
            {cat}
          </button>
        ))}
      </div>

      {featuredNews && (
        <div className="card-white" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ position: "relative" }}>
            <img src={featuredNews.hinh_anh} alt={featuredNews.tieu_de} style={{ width: "100%", height: 170, objectFit: "cover", display: "block" }} />
            <span style={{ position: "absolute", top: 10, left: 10, background: "var(--green-mid)", color: "#fff", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 999 }}>
              ★ NỔI BẬT
            </span>
          </div>
          <div style={{ padding: 14 }}>
            <h2 style={{ fontSize: 15.5, fontWeight: 900, color: "var(--ink)" }}>{featuredNews.tieu_de}</h2>
            <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 6, lineHeight: 1.45 }}>{featuredNews.noi_dung}</p>
            <div style={{ fontSize: 11.5, color: "var(--green-main)", marginTop: 8, fontWeight: 600, display: "flex", gap: 14 }}>
              <span>📅 {formatDate(featuredNews.ngay_dang)}</span>
              <span>🕒 {featuredNews.thoi_gian_doc || "4 phút đọc"}</span>
            </div>
            {Array.isArray(featuredNews.relatedProductIds) && featuredNews.relatedProductIds.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                {featuredNews.relatedProductIds.map((pid) => {
                  const sp = specialties.find((x) => x.ma_dac_san === pid);
                  return sp ? (
                    <button key={pid} className="btn-detail-pill" onClick={() => openDetail(pid)}>🏷️ {sp.ten_dac_san} ›</button>
                  ) : null;
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="sec-head">
        <div className="sec-title">┃ Bài viết mới nhất</div>
        <button className="sec-link" onClick={() => { setNewsCat("Tất cả"); setNewsSearch(""); }}>Xem tất cả &gt;</button>
      </div>
      {otherNews.map((n) => (
        <div key={n.ma_tin_tuc} className="card-white" style={{ display: "flex", gap: 12, alignItems: "center", padding: 10 }}>
          <img src={n.hinh_anh} alt={n.tieu_de} style={{ width: 108, height: 78, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "inline-block", background: "var(--green-soft)", color: "var(--green-dark)", fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 999, textTransform: "uppercase" }}>
              {n.danh_muc_tin || "ĐẶC SẢN"}
            </span>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: "var(--ink)", marginTop: 4, lineHeight: 1.3 }}>{n.tieu_de}</div>
            <div style={{ fontSize: 11, color: "var(--green-main)", marginTop: 4, fontWeight: 600 }}>📅 {formatDate(n.ngay_dang)}</div>
            {Array.isArray(n.relatedProductIds) && n.relatedProductIds.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 5 }}>
                {n.relatedProductIds.map((pid) => {
                  const sp = specialties.find((x) => x.ma_dac_san === pid);
                  return sp ? (
                    <button key={pid} className="btn-detail-pill" style={{ fontSize: 10, padding: "2px 7px" }} onClick={() => openDetail(pid)}>🏷️ {sp.ten_dac_san} ›</button>
                  ) : null;
                })}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
