import { Icon } from "../../components/Icons";
import { formatDate } from "../../api/apiClient";

export function NewsPage({
  newsSearch,
  setNewsSearch,
  newsCat,
  setNewsCat,
  filteredNews,
  allNews = [],
  selectedArticle,
  setSelectedArticle,
  openNewsDetail,
  specialties,
  openDetail,
  setPage,
  showToast,
}) {
  if (selectedArticle) {
    const paragraphs = String(selectedArticle.noi_dung || "")
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const relatedArticles = (allNews.length ? allNews : filteredNews)
      .filter((x) => x.ma_tin_tuc !== selectedArticle.ma_tin_tuc)
      .slice(0, 3);

    const handleShare = () => {
      const shareUrl = `${window.location.origin}/?news=${selectedArticle.ma_tin_tuc}`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(shareUrl).catch(() => {});
      }
      showToast("Đã sao chép liên kết bài viết!");
    };

    return (
      <div>
        <div style={{ padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", borderBottom: "1px solid var(--border)" }}>
          <button className="btn-detail-pill" style={{ display: "inline-flex", alignItems: "center", gap: 4 }} onClick={() => setSelectedArticle(null)}>
            <Icon name="chevLeft" size={14} /> Tin tức
          </button>
          <span style={{ fontSize: 13.5, fontWeight: 800, color: "var(--green-dark)" }}>Chi tiết bài viết</span>
          <button className="icon-circle" title="Chia sẻ" onClick={handleShare}>
            <Icon name="share" size={15} />
          </button>
        </div>

        <div className="card-white" style={{ padding: 0, overflow: "hidden" }}>
          <img src={selectedArticle.hinh_anh || "/images/tin_tuc_le_hoi.jpg"} alt={selectedArticle.tieu_de} style={{ width: "100%", height: 215, objectFit: "cover", display: "block" }} />
          <div style={{ padding: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ background: "var(--green-soft)", color: "var(--green-dark)", fontSize: 11, fontWeight: 800, padding: "3px 10px", borderRadius: 999, textTransform: "uppercase" }}>
                {selectedArticle.danh_muc_tin || "Đặc sản"}
              </span>
              {selectedArticle.noi_bat && (
                <span style={{ background: "#fef3c7", color: "#92400e", fontSize: 11, fontWeight: 800, padding: "3px 10px", borderRadius: 999 }}>
                  ★ Nổi bật
                </span>
              )}
            </div>

            <h1 style={{ fontSize: 19, fontWeight: 900, color: "var(--ink)", marginTop: 10, lineHeight: 1.35 }}>
              {selectedArticle.tieu_de}
            </h1>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: 12, color: "var(--muted)", marginTop: 10, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>
              <span>✍️ {selectedArticle.tac_gia || "Ban biên tập Đất Mũi"}</span>
              <span>📅 {formatDate(selectedArticle.ngay_dang)}</span>
              <span>🕒 {selectedArticle.thoi_gian_doc || "4 phút đọc"}</span>
              <span>👁 {selectedArticle.luot_xem || 1} lượt xem</span>
            </div>

            {selectedArticle.tom_tat && (
              <div style={{ marginTop: 12, padding: "10px 12px", background: "var(--green-tint)", borderLeft: "3px solid var(--green-main)", borderRadius: 8, fontSize: 13, fontWeight: 600, color: "var(--green-dark)", lineHeight: 1.5 }}>
                {selectedArticle.tom_tat}
              </div>
            )}

            <div style={{ marginTop: 14, fontSize: 13.5, lineHeight: 1.75, color: "var(--ink)", display: "flex", flexDirection: "column", gap: 11 }}>
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {Array.isArray(selectedArticle.relatedProductIds) && selectedArticle.relatedProductIds.length > 0 && (
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: "var(--green-dark)", marginBottom: 8 }}>
                  🍽️ Đặc sản liên quan trong bài viết
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {selectedArticle.relatedProductIds.map((pid) => {
                    const sp = specialties.find((x) => x.ma_dac_san === pid);
                    return sp ? (
                      <button key={pid} className="btn-detail-pill" onClick={() => openDetail(pid)}>
                        🏷️ {sp.ten_dac_san} ›
                      </button>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {relatedArticles.length > 0 && (
          <div style={{ marginTop: 6 }}>
            <div className="sec-head">
              <div className="sec-title">📰 Bài viết liên quan</div>
            </div>
            {relatedArticles.map((n) => (
              <div
                key={n.ma_tin_tuc}
                className="card-white"
                style={{ display: "flex", gap: 12, alignItems: "center", padding: 10, cursor: "pointer" }}
                onClick={() => openNewsDetail(n.ma_tin_tuc)}
              >
                <img src={n.hinh_anh} alt={n.tieu_de} style={{ width: 96, height: 68, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "inline-block", background: "var(--green-soft)", color: "var(--green-dark)", fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 999, textTransform: "uppercase" }}>
                    {n.danh_muc_tin || "ĐẶC SẢN"}
                  </span>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "var(--ink)", marginTop: 4, lineHeight: 1.3 }}>{n.tieu_de}</div>
                  <div style={{ fontSize: 11, color: "var(--green-main)", marginTop: 3, fontWeight: 600 }}>📅 {formatDate(n.ngay_dang)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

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
        <div className="card-white" style={{ padding: 0, overflow: "hidden", cursor: "pointer" }} onClick={() => openNewsDetail(featuredNews.ma_tin_tuc)}>
          <div style={{ position: "relative" }}>
            <img src={featuredNews.hinh_anh} alt={featuredNews.tieu_de} style={{ width: "100%", height: 170, objectFit: "cover", display: "block" }} />
            <span style={{ position: "absolute", top: 10, left: 10, background: "var(--green-mid)", color: "#fff", fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 999 }}>
              ★ NỔI BẬT
            </span>
          </div>
          <div style={{ padding: 14 }}>
            <h2 style={{ fontSize: 15.5, fontWeight: 900, color: "var(--ink)" }}>{featuredNews.tieu_de}</h2>
            <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 6, lineHeight: 1.45 }}>
              {featuredNews.tom_tat || String(featuredNews.noi_dung || "").slice(0, 140) + "..."}
            </p>
            <div style={{ fontSize: 11.5, color: "var(--green-main)", marginTop: 8, fontWeight: 600, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>📅 {formatDate(featuredNews.ngay_dang)} · 👁 {featuredNews.luot_xem || 0}</span>
              <span style={{ fontWeight: 800 }}>Đọc tiếp →</span>
            </div>
          </div>
        </div>
      )}

      <div className="sec-head">
        <div className="sec-title">┃ Bài viết mới nhất</div>
        <button className="sec-link" onClick={() => { setNewsCat("Tất cả"); setNewsSearch(""); }}>Xem tất cả &gt;</button>
      </div>
      {otherNews.map((n) => (
        <div
          key={n.ma_tin_tuc}
          className="card-white"
          style={{ display: "flex", gap: 12, alignItems: "center", padding: 10, cursor: "pointer" }}
          onClick={() => openNewsDetail(n.ma_tin_tuc)}
        >
          <img src={n.hinh_anh} alt={n.tieu_de} style={{ width: 108, height: 78, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "inline-block", background: "var(--green-soft)", color: "var(--green-dark)", fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 999, textTransform: "uppercase" }}>
              {n.danh_muc_tin || "ĐẶC SẢN"}
            </span>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: "var(--ink)", marginTop: 4, lineHeight: 1.3 }}>{n.tieu_de}</div>
            <div style={{ fontSize: 11, color: "var(--green-main)", marginTop: 4, fontWeight: 600, display: "flex", justifyContent: "space-between" }}>
              <span>📅 {formatDate(n.ngay_dang)} · 👁 {n.luot_xem || 0}</span>
              <span>Đọc chi tiết ›</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
