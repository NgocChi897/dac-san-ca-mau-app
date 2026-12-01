import { Icon } from "../../components/Icons";
import { BrandLogo } from "../../components/BrandLogo";
import { formatDate } from "../../api/apiClient";

export function SpecialtyDetailPage({
  detail,
  detailTab,
  setDetailTab,
  detailImgIdx,
  setDetailImgIdx,
  isFav,
  toggleFavorite,
  reviewForm,
  setReviewForm,
  submitReview,
  setPage,
  showToast,
}) {
  if (!detail) return null;
  const detailImgs = Array.isArray(detail.hinh_anh_list) && detail.hinh_anh_list.length ? detail.hinh_anh_list : [detail.hinh_anh];
  const safeIdx = detailImgIdx % detailImgs.length;

  return (
    <div>
      <div style={{ padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", borderBottom: "1px solid var(--border)" }}>
        <button className="btn-detail-pill" style={{ display: "inline-flex", alignItems: "center", gap: 4 }} onClick={() => setPage("explore")}><Icon name="chevLeft" size={14} /> Quay lại</button>
        <BrandLogo size={38} />
        <div style={{ display: "flex", gap: 6 }}>
          <button className="icon-circle" title="Chia sẻ" onClick={() => showToast("Đã sao chép liên kết đặc sản!")}><Icon name="share" size={15} /></button>
          <button
            className="icon-circle"
            style={{ color: isFav(detail.ma_dac_san) ? "#dc2626" : "var(--green-dark)" }}
            onClick={() => toggleFavorite(detail.ma_dac_san)}
          >
            <Icon name="heart" size={16} filled={isFav(detail.ma_dac_san)} />
          </button>
        </div>
      </div>

      <div style={{ padding: "12px 14px 8px" }}>
        <div style={{ position: "relative", borderRadius: 18, overflow: "hidden", height: 205 }}>
          <img src={detailImgs[safeIdx]} alt={detail.ten_dac_san} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          {detailImgs.length > 1 && (
            <>
              <button type="button" onClick={() => setDetailImgIdx((safeIdx - 1 + detailImgs.length) % detailImgs.length)} style={{ position: "absolute", top: "50%", left: 8, transform: "translateY(-50%)", width: 28, height: 28, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.45)", color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="chevLeft" size={16} /></button>
              <button type="button" onClick={() => setDetailImgIdx((safeIdx + 1) % detailImgs.length)} style={{ position: "absolute", top: "50%", right: 8, transform: "translateY(-50%)", width: 28, height: 28, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.45)", color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="chevRight" size={16} /></button>
            </>
          )}
          <span style={{ position: "absolute", bottom: 10, left: 10, background: "rgba(0,0,0,0.55)", color: "#fff", fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 999 }}>
            📷 {safeIdx + 1} / {detailImgs.length}
          </span>
          <div style={{ position: "absolute", bottom: 12, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 5 }}>
            {detailImgs.map((_, i) => (
              <span key={i} onClick={() => setDetailImgIdx(i)} style={{ width: i === safeIdx ? 14 : 6, height: 6, borderRadius: 99, background: i === safeIdx ? "#fff" : "rgba(255,255,255,0.6)", cursor: "pointer" }} />
            ))}
          </div>
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: "var(--green-dark)", marginTop: 10 }}>{detail.ten_dac_san}</h1>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, fontSize: 12.5, marginTop: 6, alignItems: "center" }}>
          <span>📍 Xuất xứ: <strong>{detail.nguon_goc}</strong></span>
          <span>🏷️ Giá tham khảo: <strong style={{ color: "var(--red-price)", fontSize: 15 }}>{detail.gia_tham_khao}</strong></span>
        </div>
        <div style={{ display: "flex", gap: 14, fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
          <span style={{ color: "#f59e0b", fontWeight: 800 }}>★ {detail.so_sao_tb || 4.9}/5 <span style={{ color: "var(--muted)", fontWeight: 500 }}>({detail.so_luot_danh_gia || "2.5k"} đánh giá)</span></span>
          <span>👁 {detail.luot_xem || "12.5k"} lượt xem</span>
        </div>
      </div>

      <div className="pill-row">
        {[
          ["info", "ⓘ Thông tin chung"],
          ["cook", "🍳 Chế biến"],
          ["buy", "📍 Địa điểm mua"],
          ["review", "💬 Đánh giá"],
        ].map(([k, lbl]) => (
          <button
            key={k}
            className={`pill-btn ${detailTab === k ? "active" : ""}`}
            onClick={() => {
              setDetailTab(k);
              document.getElementById(`sec-${k}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div id="sec-info" className="card-white">
        <h3 style={{ fontSize: 14.5, fontWeight: 800, color: "var(--green-dark)", marginBottom: 8 }}>🌿 Nguồn gốc &amp; Đặc điểm</h3>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <img src="/images/banner_song_nuoc.png" alt="Cà Mau" style={{ width: 105, height: 78, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
          <p style={{ fontSize: 12.5, lineHeight: 1.5, color: "var(--ink)" }}>{detail.mo_ta}</p>
        </div>
      </div>

      <div id="sec-cook" className="card-white">
        <h3 style={{ fontSize: 14.5, fontWeight: 800, color: "var(--green-dark)", marginBottom: 8 }}>🍴 Nguyên liệu &amp; Hướng dẫn chế biến</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 8, fontSize: 12 }}>
          <div>
            <div style={{ display: "inline-block", background: "var(--green-soft)", color: "var(--green-dark)", fontWeight: 700, padding: "2px 8px", borderRadius: 999, marginBottom: 6 }}>Nguyên liệu</div>
            {(detail.thanh_phan || "").split("|").map((item, idx) => (
              <p key={idx} style={{ marginBottom: 4 }}>✅ {item.trim()}</p>
            ))}
          </div>
          <div>
            <div style={{ display: "inline-block", background: "var(--green-soft)", color: "var(--green-dark)", fontWeight: 700, padding: "2px 8px", borderRadius: 999, marginBottom: 6 }}>Cách chế biến</div>
            {(detail.cach_che_bien || "").split("|").map((step, idx) => (
              <p key={idx} style={{ marginBottom: 4 }}><strong>{idx + 1}.</strong> {step.trim()}</p>
            ))}
          </div>
        </div>
        {detail.anh_che_bien && (
          <img src={detail.anh_che_bien} alt="Món chế biến" style={{ width: "100%", height: 118, objectFit: "cover", borderRadius: 12, marginTop: 8 }} />
        )}
        <div style={{ marginTop: 8, background: "#fefce8", border: "1px solid #fde68a", padding: "8px 10px", borderRadius: 10, fontSize: 12 }}>
          💡 <strong>Bảo quản:</strong> {detail.bao_quan}
        </div>
      </div>

      <div id="sec-buy" className="card-white">
        <h3 style={{ fontSize: 14.5, fontWeight: 800, color: "var(--green-dark)", marginBottom: 8 }}>📍 Địa điểm mua &amp; Thông tin liên hệ</h3>
        {(detail.dia_diem || []).map((loc) => (
          <div key={loc.ma_dia_diem} style={{ display: "flex", gap: 10, alignItems: "center", paddingBottom: 8, marginBottom: 8, borderBottom: "1px solid #eef3ec" }}>
            <img src={loc.hinh_anh || "/images/cua_hang_camau.jpg"} alt={loc.ten_co_so} style={{ width: 82, height: 68, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
            <div style={{ flex: 1, fontSize: 11.5 }}>
              <div style={{ fontWeight: 800, fontSize: 13 }}>{loc.ten_co_so}</div>
              <div style={{ color: "var(--muted)", marginTop: 2 }}>📍 {loc.dia_chi}</div>
              <div style={{ color: "var(--green-main)", fontWeight: 700, marginTop: 2 }}>📞 {loc.so_dien_thoai}</div>
              <div style={{ color: "var(--muted)" }}>🕒 Mở cửa: {loc.gio_mo_cua || "7:00 – 21:00"}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <button className="btn-detail-pill" onClick={() => showToast(`Mở bản đồ: ${loc.dia_chi}`)}>🗺️ Xem bản đồ</button>
              <button className="btn-green-pill" style={{ padding: "5px 10px", fontSize: 11 }} onClick={() => showToast(`Gọi ${loc.so_dien_thoai}`)}>📞 Gọi ngay</button>
            </div>
          </div>
        ))}
      </div>

      <div id="sec-review" className="card-white">
        <h3 style={{ fontSize: 14.5, fontWeight: 800, color: "var(--green-dark)", marginBottom: 8 }}>⭐ Đánh giá &amp; Nhận xét</h3>
        <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 12 }}>
          <div style={{ textAlign: "center", minWidth: 82 }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: "var(--green-dark)" }}>{detail.so_sao_tb || 4.9}</div>
            <div style={{ color: "#f59e0b", fontSize: 13 }}>★★★★★</div>
            <div style={{ fontSize: 10.5, color: "var(--muted)" }}>({detail.so_luot_danh_gia || "2.5k"} đánh giá)</div>
          </div>
          <div style={{ flex: 1 }}>
            {(detail.danh_gia || []).map((r) => (
              <div key={r.ma_danh_gia} style={{ borderBottom: "1px solid #eef3ec", padding: "6px 0", fontSize: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{r.ten_nguoi_gui}</strong>
                  <span style={{ fontSize: 10.5, color: "var(--muted)" }}>{r.thoi_gian_hien_thi || formatDate(r.ngay_gui)}</span>
                </div>
                <div style={{ color: "#f59e0b", fontSize: 11 }}>{"★".repeat(r.so_sao)}</div>
                <p style={{ marginTop: 2 }}>{r.noi_dung}</p>
              </div>
            ))}
          </div>
        </div>
        <form onSubmit={submitReview} style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <select
            className="input-field"
            style={{ width: 76, marginBottom: 0, padding: "8px 6px" }}
            value={reviewForm.so_sao}
            onChange={(e) => setReviewForm({ ...reviewForm, so_sao: Number(e.target.value) })}
          >
            {[5, 4, 3, 2, 1].map((s) => <option key={s} value={s}>{s} ★</option>)}
          </select>
          <input
            className="input-field"
            style={{ marginBottom: 0, flex: 1 }}
            placeholder="Viết nhận xét của bạn..."
            required
            value={reviewForm.noi_dung}
            onChange={(e) => setReviewForm({ ...reviewForm, noi_dung: e.target.value })}
          />
          <button className="btn-green-pill" type="submit" style={{ padding: "10px 14px", whiteSpace: "nowrap" }}>➤ Gửi</button>
        </form>
      </div>
    </div>
  );
}
