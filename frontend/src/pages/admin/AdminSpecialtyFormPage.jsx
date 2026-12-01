import { Icon } from "../../components/Icons";

export function AdminSpecialtyFormPage({
  editingSpecId,
  specForm,
  setSpecForm,
  allCats,
  allLocs,
  onSave,
  onCancel,
}) {
  return (
    <div>
      <div style={{ background: "linear-gradient(135deg, #2e8b3c, #14532d)", color: "#fff", borderRadius: 14, padding: "12px 14px", marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
        <button onClick={onCancel} style={{ border: "none", background: "rgba(255,255,255,0.2)", color: "#fff", width: 28, height: 28, borderRadius: "50%", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="chevLeft" size={16} />
        </button>
        <span style={{ fontSize: 15.5, fontWeight: 800 }}>{editingSpecId ? "Sửa Đặc sản" : "Thêm Đặc sản"}</span>
      </div>

      <form
        className="admin-card"
        onSubmit={async (e) => {
          e.preventDefault();
          const payload = { ...specForm, hinh_anh: specForm.hinh_anh_list[0] || specForm.hinh_anh };
          await onSave(payload);
        }}
      >
        <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", height: 140, marginBottom: 10 }}>
          <img src={specForm.hinh_anh_list[0] || specForm.hinh_anh} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <span style={{ position: "absolute", bottom: 8, left: 8, background: "rgba(0,0,0,0.6)", color: "#fff", fontSize: 11, padding: "2px 8px", borderRadius: 999 }}>
            📷 1 / {Math.max(1, specForm.hinh_anh_list.length)}
          </span>
        </div>

        <label style={{ fontSize: 12, fontWeight: 700, display: "block", marginBottom: 4 }}>Danh mục *</label>
        <select className="input-field" value={specForm.ma_danh_muc} onChange={(e) => setSpecForm({ ...specForm, ma_danh_muc: Number(e.target.value) })}>
          {allCats.map((c) => <option key={c.ma_danh_muc} value={c.ma_danh_muc}>{c.ten_danh_muc}</option>)}
        </select>

        <label style={{ fontSize: 12, fontWeight: 700, display: "block", marginBottom: 6 }}>Địa điểm bán * (Chọn nhiều nơi - đồng bộ tab Địa điểm mua)</label>
        <div style={{ background: "#f8fbf7", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", marginBottom: 10, display: "flex", flexDirection: "column", gap: 6 }}>
          {allLocs.map((loc) => {
            const checked = specForm.locationIds.includes(loc.ma_dia_diem);
            return (
              <label key={loc.ma_dia_diem} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  style={{ accentColor: "var(--green-main)" }}
                  checked={checked}
                  onChange={() => {
                    const next = checked
                      ? specForm.locationIds.filter((x) => x !== loc.ma_dia_diem)
                      : [...specForm.locationIds, loc.ma_dia_diem];
                    setSpecForm({ ...specForm, locationIds: next });
                  }}
                />
                <span>{loc.ten_co_so}</span>
              </label>
            );
          })}
        </div>

        <label style={{ fontSize: 12, fontWeight: 700, display: "block", marginBottom: 4 }}>Tên đặc sản *</label>
        <input className="input-field" required value={specForm.ten_dac_san} onChange={(e) => setSpecForm({ ...specForm, ten_dac_san: e.target.value })} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: "block", marginBottom: 4 }}>Xuất xứ</label>
            <input className="input-field" value={specForm.nguon_goc} onChange={(e) => setSpecForm({ ...specForm, nguon_goc: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: "block", marginBottom: 4 }}>Giá tham khảo</label>
            <input className="input-field" placeholder="450.000đ/kg" value={specForm.gia_tham_khao} onChange={(e) => setSpecForm({ ...specForm, gia_tham_khao: e.target.value })} />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>Danh sách hình ảnh slider ({specForm.hinh_anh_list.length})</label>
          <button type="button" className="btn-green-pill" style={{ padding: "4px 10px", fontSize: 11 }} onClick={() => setSpecForm({ ...specForm, hinh_anh_list: [...specForm.hinh_anh_list, "/images/cua_hap.jpg"] })}>+ Thêm ảnh</button>
        </div>
        {specForm.hinh_anh_list.map((imgUrl, idx) => (
          <div key={idx} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
            <input
              className="input-field"
              style={{ marginBottom: 0, flex: 1, padding: "7px 10px" }}
              placeholder="/images/..."
              value={imgUrl}
              onChange={(e) => {
                const next = [...specForm.hinh_anh_list];
                next[idx] = e.target.value;
                setSpecForm({ ...specForm, hinh_anh: next[0] || specForm.hinh_anh, hinh_anh_list: next });
              }}
            />
            {specForm.hinh_anh_list.length > 1 && (
              <button
                type="button"
                className="btn-sq-del"
                onClick={() => {
                  const next = specForm.hinh_anh_list.filter((_, i) => i !== idx);
                  setSpecForm({ ...specForm, hinh_anh: next[0] || "", hinh_anh_list: next });
                }}
              >
                <Icon name="trash" size={12} />
              </button>
            )}
          </div>
        ))}

        <label style={{ fontSize: 12, fontWeight: 700, display: "block", marginBottom: 4 }}>Nguồn gốc &amp; Đặc điểm (Mô tả)</label>
        <textarea className="input-field" rows={3} value={specForm.mo_ta} onChange={(e) => setSpecForm({ ...specForm, mo_ta: e.target.value })} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <button type="button" onClick={onCancel} style={{ padding: 10, borderRadius: 999, border: "1px solid var(--border)", background: "#f3f4f6", fontWeight: 700, cursor: "pointer" }}>Hủy bỏ</button>
          <button type="submit" className="btn-auth-submit" style={{ padding: 10 }}>💾 Lưu lại</button>
        </div>
      </form>
    </div>
  );
}
