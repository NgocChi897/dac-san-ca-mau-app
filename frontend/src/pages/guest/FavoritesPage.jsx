import { Icon } from "../../components/Icons";
import { BrandLogo } from "../../components/BrandLogo";
import { UserAvatar } from "../../components/UserAvatar";

export function FavoritesPage({
  user,
  savedList,
  handleUserLogout,
  toggleFavorite,
  clearAllFavorites,
  openDetail,
  setPage,
}) {
  return (
    <div>
      <div className="scenic-sub-header" style={{ backgroundImage: "url(/images/banner_song_nuoc.png)", paddingBottom: 18 }}>
        <div className="scenic-sub-overlay" />
        <div className="scenic-sub-inner">
          <div className="sub-top-bar">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button className="icon-circle" onClick={() => setPage("home")}><Icon name="chevLeft" size={18} /></button>
              <BrandLogo size={44} />
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button className="icon-circle" onClick={() => setPage("news")}>
                <Icon name="bell" size={17} />
                <span className="notif-dot" />
              </button>
              <button className="icon-circle" title={user ? "Hồ sơ cá nhân" : "Đăng nhập"} onClick={() => setPage(user ? "profile" : "login")}><UserAvatar user={user} size={17} circleSize={30} /></button>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
            <div style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.85)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
              ❤️
            </div>
            <div>
              <h1 style={{ fontSize: 19, fontWeight: 900, color: "var(--green-dark)", lineHeight: 1.15 }}>Sản phẩm yêu thích</h1>
              <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>Danh sách đặc sản bạn đã lưu</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card-white" style={{ marginTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f2faef", padding: "10px 12px", borderRadius: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 26, height: 26, borderRadius: "50%", background: "var(--green-main)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 900, flexShrink: 0 }}>✓</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: "var(--green-dark)" }}>
              {user ? `Xin chào, ${user.ho_ten}!` : "Chế độ khách du lịch"}
            </div>
            <div style={{ fontSize: 11.5, color: "var(--muted)" }}>
              {user ? "Tài khoản: Khách du lịch" : "Đăng nhập để đồng bộ yêu thích"}
            </div>
          </div>
        </div>
        <div style={{ borderLeft: "1px solid var(--border)", paddingLeft: 10 }}>
          {user ? (
            <button className="btn-detail-pill" style={{ background: "#fff", border: "1px solid var(--border)", padding: "6px 12px", fontSize: 11.5 }} onClick={handleUserLogout}>↪ Đăng xuất</button>
          ) : (
            <button className="btn-green-pill" onClick={() => setPage("login")}>Đăng nhập</button>
          )}
        </div>
      </div>

      {savedList.length === 0 ? (
        <div className="card-white" style={{ textAlign: "center", padding: 28 }}>
          <p style={{ fontSize: 13.5, color: "var(--muted)" }}>Bạn chưa lưu đặc sản nào vào danh sách yêu thích.</p>
          <button className="btn-green-pill" style={{ marginTop: 12 }} onClick={() => setPage("explore")}>Khám phá đặc sản ngay</button>
        </div>
      ) : (
        <>
          {savedList.map((f) => (
            <div key={f.ma_dac_san} className="card-white" style={{ padding: 10, borderRadius: 16, marginBottom: 10 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "stretch" }}>
                <div style={{ position: "relative", width: 122, height: 96, borderRadius: 12, overflow: "hidden", flexShrink: 0 }}>
                  <img src={f.hinh_anh} alt={f.ten_dac_san} style={{ width: "100%", height: "100%", objectFit: "cover", cursor: "pointer" }} onClick={() => openDetail(f.ma_dac_san)} />
                  <span style={{ position: "absolute", top: 6, right: 6, color: "#fff", fontSize: 13, textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>♡</span>
                </div>

                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 6 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 14.5, fontWeight: 800, color: "var(--ink)", lineHeight: 1.2 }}>{f.ten_dac_san}</div>
                      <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 3 }}>📍 Xuất xứ: {f.nguon_goc || "Cà Mau"}</div>
                      <div className="prod-rating" style={{ marginTop: 2 }}>★ {f.so_sao_tb || 4.8} <span>({f.so_luot_danh_gia || "1.2k"} đánh giá)</span></div>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flexShrink: 0 }}>
                      <Icon name="heart" size={17} color="#e11d48" filled />
                      <button
                        title="Xóa khỏi yêu thích"
                        style={{ width: 26, height: 26, borderRadius: 8, border: "1px solid #e5e7eb", background: "#f9fafb", cursor: "pointer", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center" }}
                        onClick={() => toggleFavorite(f.ma_dac_san)}
                      >
                        <Icon name="trash" size={13} />
                      </button>
                    </div>
                  </div>

                  <div style={{ marginTop: 5 }}>
                    <div style={{ fontSize: 11, background: "#eff7ec", padding: "3px 9px", borderRadius: 999, color: "var(--muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginBottom: 6 }}>
                      {f.mo_ta_ngan || f.mo_ta}
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <button
                        className="btn-detail-pill"
                        style={{ background: "#fff", border: "1px solid #9ca3af", color: "var(--ink)", padding: "4px 12px", fontSize: 11.5 }}
                        onClick={() => openDetail(f.ma_dac_san)}
                      >
                        Xem chi tiết →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          <div style={{ padding: "2px 14px 14px" }}>
            <button
              className="btn-detail-pill"
              style={{ width: "100%", padding: 11, fontSize: 12.5, background: "#dff0d8", color: "var(--green-dark)", borderRadius: 14 }}
              onClick={clearAllFavorites}
            >
              🗑️ Xóa tất cả danh sách
            </button>
          </div>
        </>
      )}
    </div>
  );
}
