import { useState } from "react";
import { Icon } from "../../components/Icons";
import { AdminShell } from "../../components/AdminShell";
import { AdminSpecialtyFormPage } from "./AdminSpecialtyFormPage";
import { formatDate } from "../../api/apiClient";

export function AdminDashboardPage({
  toast,
  showToast,
  adminData,
  categories,
  specialties,
  news,
  adminTab,
  setAdminTab,
  loadAdminData,
  loadPublic,
  adminPost,
  adminPut,
  adminDelete,
  handleAdminLogout,
  setPage,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openAccordions, setOpenAccordions] = useState({
    "dac-san": true,
    "danh-muc": true,
    "dia-diem": true,
    "tin-tuc": true,
    "danh-gia": true,
  });
  const [showAddPanel, setShowAddPanel] = useState("");
  const [adminSearch, setAdminSearch] = useState("");
  const [reviewFilterProd, setReviewFilterProd] = useState("all");
  const [editingSpecId, setEditingSpecId] = useState(null);
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingLocId, setEditingLocId] = useState(null);
  const [editingNewsId, setEditingNewsId] = useState(null);

  const allSpecs = adminData?.dac_san || specialties;
  const allCats = adminData?.danh_muc || categories;
  const allLocs = adminData?.dia_diem_ban || [];
  const allNews = adminData?.tin_tuc || news;
  const allReviews = adminData?.danh_gia || [];

  const [specForm, setSpecForm] = useState({
    ten_dac_san: "", ma_danh_muc: 1, gia_tham_khao: "", nguon_goc: "Cà Mau",
    mo_ta: "", hinh_anh: "/images/cua_camau.jpg", hinh_anh_list: ["/images/cua_camau.jpg"],
    anh_che_bien: "/images/cua_hap.jpg", locationIds: [1],
  });
  const [recipeSpecId, setRecipeSpecId] = useState(1);
  const [recipeIngs, setRecipeIngs] = useState(["Cua Cà Mau tươi", "Gia vị: muối, tiêu, tỏi..."]);
  const [recipeSteps, setRecipeSteps] = useState(["Sơ chế cua, rửa sạch.", "Hấp hoặc rang với gia vị.", "Thưởng thức khi còn nóng."]);
  const [recipeStorage, setRecipeStorage] = useState("");
  const [recipeImg, setRecipeImg] = useState("/images/cua_hap.jpg");
  const [newCat, setNewCat] = useState({ ten_danh_muc: "", hinh_anh: "/images/cua_camau.jpg", mo_ta: "" });
  const [newLoc, setNewLoc] = useState({ ten_co_so: "", dia_chi: "", so_dien_thoai: "", gio_mo_cua: "7:00 – 21:00", gioi_thieu: "", hinh_anh: "/images/cua_hang_camau.jpg" });
  const [newNews, setNewNews] = useState({
    tieu_de: "",
    tom_tat: "",
    hinh_anh: "/images/tin_tuc_le_hoi.jpg",
    danh_muc_tin: "Đặc sản",
    tac_gia: "Ban biên tập Đất Mũi",
    thoi_gian_doc: "4 phút đọc",
    noi_bat: false,
    trang_thai: 1,
    noi_dung: "",
    relatedProductIds: [],
  });

  const toggleAcc = (k) => setOpenAccordions((prev) => ({ ...prev, [k]: !prev[k] }));

  const loadRecipeForSpec = (id) => {
    const sp = allSpecs.find((x) => x.ma_dac_san === Number(id));
    if (!sp) return;
    setRecipeSpecId(sp.ma_dac_san);
    setRecipeIngs((sp.thanh_phan || "").split("|").map((x) => x.trim()).filter(Boolean));
    setRecipeSteps((sp.cach_che_bien || "").split("|").map((x) => x.trim()).filter(Boolean));
    setRecipeStorage(sp.bao_quan || "");
    setRecipeImg(sp.anh_che_bien || sp.hinh_anh || "/images/cua_hap.jpg");
  };

  const openSpecForm = (sp = null) => {
    if (sp) {
      setEditingSpecId(sp.ma_dac_san);
      setSpecForm({
        ten_dac_san: sp.ten_dac_san || "",
        ma_danh_muc: sp.ma_danh_muc || (allCats[0]?.ma_danh_muc || 1),
        gia_tham_khao: sp.gia_tham_khao || "",
        nguon_goc: sp.nguon_goc || "Cà Mau",
        mo_ta: sp.mo_ta || "",
        hinh_anh: sp.hinh_anh || "/images/cua_camau.jpg",
        hinh_anh_list: Array.isArray(sp.hinh_anh_list) && sp.hinh_anh_list.length ? sp.hinh_anh_list : [sp.hinh_anh || "/images/cua_camau.jpg"],
        anh_che_bien: sp.anh_che_bien || "/images/cua_hap.jpg",
        locationIds: Array.isArray(sp.locationIds) ? sp.locationIds : [],
      });
    } else {
      setEditingSpecId(null);
      setSpecForm({
        ten_dac_san: "",
        ma_danh_muc: allCats[0]?.ma_danh_muc || 1,
        gia_tham_khao: "",
        nguon_goc: "Cà Mau",
        mo_ta: "",
        hinh_anh: "/images/cua_camau.jpg",
        hinh_anh_list: ["/images/cua_camau.jpg"],
        anh_che_bien: "/images/cua_hap.jpg",
        locationIds: allLocs[0] ? [allLocs[0].ma_dia_diem] : [],
      });
    }
    setAdminTab("dac-san-form");
  };

  return (
    <AdminShell
      toast={toast}
      sidebarOpen={sidebarOpen}
      setSidebarOpen={setSidebarOpen}
      adminTab={adminTab}
      setAdminTab={setAdminTab}
      openAccordions={openAccordions}
      toggleAcc={toggleAcc}
      onOpenRecipe={() => loadRecipeForSpec(recipeSpecId || allSpecs[0]?.ma_dac_san || 1)}
      onResetAddPanel={() => setShowAddPanel("")}
      onLogout={handleAdminLogout}
      onSwitchToGuest={() => setPage("home")}
    >
      {adminTab === "overview" && (
        <div>
          <div style={{ borderRadius: 16, overflow: "hidden", position: "relative", height: 96, marginBottom: 12, backgroundImage: "url(/images/banner_datmui.png)", backgroundSize: "cover", backgroundPosition: "center" }}>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(20,83,45,0.85), rgba(27,107,47,0.35))" }} />
            <div style={{ position: "relative", zIndex: 2, padding: 14, color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center", height: "100%" }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 900, display: "flex", alignItems: "center", gap: 6 }}><Icon name="home" size={18} /> Tổng quan hệ thống</div>
                <div style={{ fontSize: 11.5, opacity: 0.9, marginTop: 2 }}>Dữ liệu đồng bộ trực tiếp với ứng dụng khách</div>
              </div>
              <button onClick={() => { loadAdminData(); loadPublic(); showToast("Đã làm mới dữ liệu!"); }} style={{ width: 32, height: 32, borderRadius: 9, border: "1px solid rgba(255,255,255,0.4)", background: "rgba(255,255,255,0.2)", color: "#fff", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="refresh" size={15} />
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
            <div className="kpi-card" style={{ background: "#fff", cursor: "pointer" }} onClick={() => setAdminTab("dac-san")}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 34, height: 34, borderRadius: 10, background: "#eaf7eb", color: "var(--green-main)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Icon name="utensils" size={18} /></span>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 900 }}>{allSpecs.length}</div>
                  <div style={{ fontSize: 11.5, color: "var(--muted)" }}>Đặc sản</div>
                </div>
              </div>
            </div>
            <div className="kpi-card" style={{ background: "#fff", cursor: "pointer" }} onClick={() => setAdminTab("danh-muc")}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 34, height: 34, borderRadius: 10, background: "#eef6ff", color: "#2563eb", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Icon name="grid" size={18} /></span>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 900 }}>{allCats.length}</div>
                  <div style={{ fontSize: 11.5, color: "var(--muted)" }}>Danh mục</div>
                </div>
              </div>
            </div>
            <div className="kpi-card" style={{ background: "#fff", cursor: "pointer" }} onClick={() => setAdminTab("dia-diem")}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 34, height: 34, borderRadius: 10, background: "#fff7e6", color: "#d97706", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Icon name="mapPin" size={18} /></span>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 900 }}>{allLocs.length}</div>
                  <div style={{ fontSize: 11.5, color: "var(--muted)" }}>Địa điểm mua</div>
                </div>
              </div>
            </div>
            <div className="kpi-card" style={{ background: "#fff", cursor: "pointer" }} onClick={() => setAdminTab("danh-gia")}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 34, height: 34, borderRadius: 10, background: "#f3e8ff", color: "#7e22ce", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Icon name="star" size={18} /></span>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 900 }}>{allReviews.length}</div>
                  <div style={{ fontSize: 11.5, color: "var(--muted)" }}>Đánh giá ({allNews.length} tin)</div>
                </div>
              </div>
            </div>
          </div>

          <div className="admin-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 13.5, color: "var(--green-dark)" }}>Thống kê truy cập</strong>
              <span style={{ fontSize: 11.5, fontWeight: 800, color: "#15803d" }}>↑ +18%</span>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 64, padding: "6px 4px 0" }}>
              {[32, 48, 38, 62, 54, 78, 92, 70, 84].map((h, i) => (
                <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 6, background: i >= 6 ? "linear-gradient(180deg, #2e8b3c, #14532d)" : "#bbf7d0" }} />
              ))}
            </div>
          </div>

          <div className="admin-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <strong style={{ fontSize: 13.5, color: "var(--green-dark)" }}>Truy cập nhanh</strong>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <button className="btn-green-pill" onClick={() => openSpecForm(null)}>+ Thêm đặc sản</button>
              <button className="btn-detail-pill" style={{ padding: "8px 10px" }} onClick={() => { loadRecipeForSpec(allSpecs[0]?.ma_dac_san || 1); setAdminTab("che-bien"); }}>🍳 Hướng dẫn chế biến</button>
              <button className="btn-detail-pill" style={{ padding: "8px 10px" }} onClick={() => setAdminTab("dia-diem")}>📍 Địa điểm mua</button>
              <button className="btn-detail-pill" style={{ padding: "8px 10px" }} onClick={() => setAdminTab("tin-tuc")}>📰 Đăng tin tức</button>
            </div>
          </div>
        </div>
      )}

      {adminTab === "dac-san" && (
        <div>
          <div style={{ background: "linear-gradient(135deg, #2e8b3c, #14532d)", color: "#fff", borderRadius: 14, padding: "12px 14px", marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="utensils" size={18} />
            <span style={{ fontSize: 15.5, fontWeight: 800 }}>Quản lý Đặc sản</span>
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <div className="input-icon-wrap" style={{ flex: 1, marginBottom: 0, background: "#fff" }}>
              <Icon name="search" size={15} color="var(--muted)" />
              <input placeholder="Tìm kiếm đặc sản..." value={adminSearch} onChange={(e) => setAdminSearch(e.target.value)} />
            </div>
            <button className="btn-green-pill" style={{ whiteSpace: "nowrap" }} onClick={() => openSpecForm(null)}>+ Thêm đặc sản</button>
          </div>
          {allSpecs
            .filter((s) => !adminSearch.trim() || s.ten_dac_san.toLowerCase().includes(adminSearch.trim().toLowerCase()))
            .map((s) => {
              const catName = s.ten_danh_muc || allCats.find((c) => c.ma_danh_muc === s.ma_danh_muc)?.ten_danh_muc || "Đặc sản";
              return (
                <div key={s.ma_dac_san} className="admin-card" style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
                  <img src={s.hinh_anh} alt={s.ten_dac_san} style={{ width: 68, height: 54, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 800, color: "var(--ink)" }}>{s.ten_dac_san}</div>
                    <span style={{ display: "inline-block", fontSize: 10, fontWeight: 700, background: "#eef7ec", color: "var(--green-dark)", padding: "2px 8px", borderRadius: 999, marginTop: 2 }}>{catName}</span>
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: "var(--red-price)", marginTop: 2 }}>{s.gia_tham_khao}</div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button className="btn-sq-edit" title="Sửa" onClick={() => openSpecForm(s)}><Icon name="edit" size={13} /></button>
                    <button className="btn-sq-del" title="Xóa" onClick={() => adminDelete("dac-san", s.ma_dac_san, "Đã xóa đặc sản")}><Icon name="trash" size={13} /></button>
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {adminTab === "dac-san-form" && (
        <AdminSpecialtyFormPage
          editingSpecId={editingSpecId}
          specForm={specForm}
          setSpecForm={setSpecForm}
          allCats={allCats}
          allLocs={allLocs}
          onCancel={() => setAdminTab("dac-san")}
          onSave={async (payload) => {
            const ok = editingSpecId
              ? await adminPut("dac-san", editingSpecId, payload, "Đã cập nhật đặc sản & đồng bộ trang khách!")
              : await adminPost("dac-san", payload, "Đã thêm đặc sản mới!");
            if (ok) setAdminTab("dac-san");
          }}
        />
      )}

      {adminTab === "che-bien" && (
        <div>
          <div style={{ background: "linear-gradient(135deg, #2e8b3c, #14532d)", color: "#fff", borderRadius: 14, padding: "12px 14px", marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="utensils" size={18} />
            <span style={{ fontSize: 15.5, fontWeight: 800 }}>Hướng dẫn chế biến</span>
          </div>
          <form
            className="admin-card"
            onSubmit={async (e) => {
              e.preventDefault();
              await adminPut(
                "dac-san",
                recipeSpecId,
                {
                  thanh_phan: recipeIngs.filter((x) => x.trim()).join("|"),
                  cach_che_bien: recipeSteps.filter((x) => x.trim()).join("|"),
                  bao_quan: recipeStorage,
                  anh_che_bien: recipeImg,
                },
                "Đã cập nhật công thức & đồng bộ sang tab Chế biến!"
              );
            }}
          >
            <label style={{ fontSize: 12, fontWeight: 700, display: "block", marginBottom: 4 }}>Chọn đặc sản</label>
            <select className="input-field" value={recipeSpecId} onChange={(e) => loadRecipeForSpec(e.target.value)}>
              {allSpecs.map((s) => <option key={s.ma_dac_san} value={s.ma_dac_san}>{s.ten_dac_san}</option>)}
            </select>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <strong style={{ fontSize: 13 }}>Nguyên liệu</strong>
              <button type="button" className="btn-green-pill" onClick={() => setRecipeIngs([...recipeIngs, ""])}>+ Thêm</button>
            </div>
            {recipeIngs.map((ing, i) => (
              <div key={i} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
                <span style={{ color: "var(--green-main)", fontWeight: 900 }}>✅</span>
                <input
                  className="input-field"
                  style={{ marginBottom: 0, flex: 1, padding: "7px 10px" }}
                  value={ing}
                  placeholder="Nhập nguyên liệu..."
                  onChange={(e) => { const next = [...recipeIngs]; next[i] = e.target.value; setRecipeIngs(next); }}
                />
                <button type="button" className="btn-sq-del" onClick={() => setRecipeIngs(recipeIngs.filter((_, idx) => idx !== i))}><Icon name="trash" size={12} /></button>
              </div>
            ))}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "12px 0 6px" }}>
              <strong style={{ fontSize: 13 }}>Cách chế biến</strong>
              <button type="button" className="btn-green-pill" onClick={() => setRecipeSteps([...recipeSteps, ""])}>+ Thêm bước</button>
            </div>
            {recipeSteps.map((st, i) => (
              <div key={i} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
                <span style={{ width: 22, height: 22, borderRadius: "50%", background: "var(--green-soft)", color: "var(--green-dark)", fontWeight: 800, fontSize: 11, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</span>
                <input
                  className="input-field"
                  style={{ marginBottom: 0, flex: 1, padding: "7px 10px" }}
                  value={st}
                  placeholder={`Bước ${i + 1}...`}
                  onChange={(e) => { const next = [...recipeSteps]; next[i] = e.target.value; setRecipeSteps(next); }}
                />
                <button type="button" className="btn-sq-del" onClick={() => setRecipeSteps(recipeSteps.filter((_, idx) => idx !== i))}><Icon name="trash" size={12} /></button>
              </div>
            ))}

            <label style={{ fontSize: 12, fontWeight: 700, display: "block", margin: "10px 0 4px" }}>Bảo quản</label>
            <input className="input-field" value={recipeStorage} onChange={(e) => setRecipeStorage(e.target.value)} />

            {recipeImg && <img src={recipeImg} alt="Món chế biến" style={{ width: "100%", height: 110, objectFit: "cover", borderRadius: 12, marginBottom: 10 }} />}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <button type="button" onClick={() => setAdminTab("dac-san")} style={{ padding: 10, borderRadius: 999, border: "1px solid var(--border)", background: "#f3f4f6", fontWeight: 700, cursor: "pointer" }}>Hủy bỏ</button>
              <button type="submit" className="btn-auth-submit" style={{ padding: 10 }}>✓ Cập nhật</button>
            </div>
          </form>
        </div>
      )}

      {adminTab === "danh-muc" && (
        <div>
          <div style={{ background: "linear-gradient(135deg, #2e8b3c, #14532d)", color: "#fff", borderRadius: 14, padding: "12px 14px", marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="grid" size={18} />
            <span style={{ fontSize: 15.5, fontWeight: 800 }}>Quản lý Danh mục</span>
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <div className="input-icon-wrap" style={{ flex: 1, marginBottom: 0, background: "#fff" }}>
              <Icon name="search" size={15} color="var(--muted)" />
              <input placeholder="Tìm danh mục..." value={adminSearch} onChange={(e) => setAdminSearch(e.target.value)} />
            </div>
            <button className="btn-green-pill" onClick={() => { setEditingCatId(null); setNewCat({ ten_danh_muc: "", hinh_anh: "/images/cua_camau.jpg", mo_ta: "" }); setShowAddPanel(showAddPanel === "danh-muc" ? "" : "danh-muc"); }}>+ Thêm danh mục</button>
          </div>
          {showAddPanel === "danh-muc" && (
            <form
              className="admin-card"
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = editingCatId
                  ? await adminPut("danh-muc", editingCatId, newCat, "Đã cập nhật danh mục!")
                  : await adminPost("danh-muc", newCat, "Đã thêm danh mục!");
                if (ok) { setShowAddPanel(""); setEditingCatId(null); setNewCat({ ten_danh_muc: "", hinh_anh: "/images/cua_camau.jpg", mo_ta: "" }); }
              }}
            >
              <input className="input-field" required placeholder="Tên danh mục *" value={newCat.ten_danh_muc} onChange={(e) => setNewCat({ ...newCat, ten_danh_muc: e.target.value })} />
              <input className="input-field" placeholder="Mô tả" value={newCat.mo_ta} onChange={(e) => setNewCat({ ...newCat, mo_ta: e.target.value })} />
              <button className="btn-auth-submit" type="submit" style={{ padding: 9 }}>{editingCatId ? "Cập nhật danh mục" : "Lưu danh mục"}</button>
            </form>
          )}
          {allCats
            .filter((c) => !adminSearch.trim() || c.ten_danh_muc.toLowerCase().includes(adminSearch.trim().toLowerCase()))
            .map((c) => {
              const count = allSpecs.filter((s) => s.ma_danh_muc === c.ma_danh_muc).length;
              return (
                <div key={c.ma_danh_muc} className="admin-card" style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
                  <img src={c.hinh_anh} alt={c.ten_danh_muc} style={{ width: 50, height: 42, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 800 }}>{c.ten_danh_muc}</div>
                    <div style={{ fontSize: 11.5, color: "var(--muted)" }}>({count} sản phẩm) • {c.mo_ta}</div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn-sq-edit" onClick={() => { setEditingCatId(c.ma_danh_muc); setNewCat({ ten_danh_muc: c.ten_danh_muc, hinh_anh: c.hinh_anh, mo_ta: c.mo_ta }); setShowAddPanel("danh-muc"); }}><Icon name="edit" size={13} /></button>
                    <button className="btn-sq-del" onClick={() => adminDelete("danh-muc", c.ma_danh_muc, "Đã xóa danh mục")}><Icon name="trash" size={13} /></button>
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {adminTab === "dia-diem" && (
        <div>
          <div style={{ background: "linear-gradient(135deg, #2e8b3c, #14532d)", color: "#fff", borderRadius: 14, padding: "12px 14px", marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="mapPin" size={18} />
            <span style={{ fontSize: 15.5, fontWeight: 800 }}>Quản lý Địa điểm mua</span>
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <div className="input-icon-wrap" style={{ flex: 1, marginBottom: 0, background: "#fff" }}>
              <Icon name="search" size={15} color="var(--muted)" />
              <input placeholder="Tìm địa điểm..." value={adminSearch} onChange={(e) => setAdminSearch(e.target.value)} />
            </div>
            <button className="btn-green-pill" onClick={() => { setEditingLocId(null); setNewLoc({ ten_co_so: "", dia_chi: "", so_dien_thoai: "", gio_mo_cua: "7:00 – 21:00", gioi_thieu: "", hinh_anh: "/images/cua_hang_camau.jpg" }); setShowAddPanel(showAddPanel === "dia-diem" ? "" : "dia-diem"); }}>+ Thêm địa điểm</button>
          </div>
          {showAddPanel === "dia-diem" && (
            <form
              className="admin-card"
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = editingLocId
                  ? await adminPut("dia-diem", editingLocId, newLoc, "Đã cập nhật địa điểm!")
                  : await adminPost("dia-diem", newLoc, "Đã thêm địa điểm!");
                if (ok) { setShowAddPanel(""); setEditingLocId(null); }
              }}
            >
              <input className="input-field" required placeholder="Tên cơ sở *" value={newLoc.ten_co_so} onChange={(e) => setNewLoc({ ...newLoc, ten_co_so: e.target.value })} />
              <input className="input-field" required placeholder="Địa chỉ *" value={newLoc.dia_chi} onChange={(e) => setNewLoc({ ...newLoc, dia_chi: e.target.value })} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <input className="input-field" placeholder="Số điện thoại" value={newLoc.so_dien_thoai} onChange={(e) => setNewLoc({ ...newLoc, so_dien_thoai: e.target.value })} />
                <input className="input-field" placeholder="Giờ mở cửa (7:00 – 21:00)" value={newLoc.gio_mo_cua} onChange={(e) => setNewLoc({ ...newLoc, gio_mo_cua: e.target.value })} />
              </div>
              <button className="btn-auth-submit" type="submit" style={{ padding: 9 }}>{editingLocId ? "Cập nhật địa điểm" : "Lưu địa điểm"}</button>
            </form>
          )}
          {allLocs
            .filter((l) => !adminSearch.trim() || l.ten_co_so.toLowerCase().includes(adminSearch.trim().toLowerCase()))
            .map((l) => (
              <div key={l.ma_dia_diem} className="admin-card" style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
                <img src={l.hinh_anh || "/images/cua_hang_camau.jpg"} alt={l.ten_co_so} style={{ width: 64, height: 54, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 800 }}>{l.ten_co_so}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{l.dia_chi}</div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--green-main)", marginTop: 2 }}>{l.so_dien_thoai} • {l.gio_mo_cua || "7:00 – 21:00"}</div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="btn-sq-edit" onClick={() => { setEditingLocId(l.ma_dia_diem); setNewLoc({ ten_co_so: l.ten_co_so, dia_chi: l.dia_chi, so_dien_thoai: l.so_dien_thoai, gio_mo_cua: l.gio_mo_cua || "7:00 – 21:00", gioi_thieu: l.gioi_thieu || "", hinh_anh: l.hinh_anh || "/images/cua_hang_camau.jpg" }); setShowAddPanel("dia-diem"); }}><Icon name="edit" size={13} /></button>
                  <button className="btn-sq-del" onClick={() => adminDelete("dia-diem", l.ma_dia_diem, "Đã xóa địa điểm")}><Icon name="trash" size={13} /></button>
                </div>
              </div>
            ))}
        </div>
      )}

      {adminTab === "tin-tuc" && (
        <div>
          <div style={{ background: "linear-gradient(135deg, #2e8b3c, #14532d)", color: "#fff", borderRadius: 14, padding: "12px 14px", marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="news" size={18} />
            <span style={{ fontSize: 15.5, fontWeight: 800 }}>Quản lý Tin tức</span>
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <div className="input-icon-wrap" style={{ flex: 1, marginBottom: 0, background: "#fff" }}>
              <Icon name="search" size={15} color="var(--muted)" />
              <input placeholder="Tìm bài viết..." value={adminSearch} onChange={(e) => setAdminSearch(e.target.value)} />
            </div>
            <button className="btn-green-pill" onClick={() => { setEditingNewsId(null); setNewNews({ tieu_de: "", tom_tat: "", hinh_anh: "/images/tin_tuc_le_hoi.jpg", danh_muc_tin: "Đặc sản", tac_gia: "Ban biên tập Đất Mũi", thoi_gian_doc: "4 phút đọc", noi_bat: false, trang_thai: 1, noi_dung: "", relatedProductIds: [] }); setShowAddPanel(showAddPanel === "tin-tuc" ? "" : "tin-tuc"); }}>+ Đăng bài viết</button>
          </div>
          {showAddPanel === "tin-tuc" && (
            <form
              className="admin-card"
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = editingNewsId
                  ? await adminPut("tin-tuc", editingNewsId, newNews, "Đã cập nhật bài viết!")
                  : await adminPost("tin-tuc", newNews, "Đã đăng bài viết mới!");
                if (ok) { setShowAddPanel(""); setEditingNewsId(null); }
              }}
            >
              <input className="input-field" required placeholder="Tiêu đề bài viết *" value={newNews.tieu_de} onChange={(e) => setNewNews({ ...newNews, tieu_de: e.target.value })} />
              <input className="input-field" placeholder="Tóm tắt ngắn (hiển thị ngoài thẻ tin)" value={newNews.tom_tat} onChange={(e) => setNewNews({ ...newNews, tom_tat: e.target.value })} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <select className="input-field" value={newNews.danh_muc_tin} onChange={(e) => setNewNews({ ...newNews, danh_muc_tin: e.target.value })}>
                  <option value="Đặc sản">Đặc sản</option>
                  <option value="Ẩm thực">Ẩm thực</option>
                  <option value="Du lịch">Du lịch</option>
                  <option value="Sự kiện">Sự kiện</option>
                </select>
                <select className="input-field" value={newNews.trang_thai} onChange={(e) => setNewNews({ ...newNews, trang_thai: Number(e.target.value) })}>
                  <option value={1}>Công khai (Đã đăng)</option>
                  <option value={0}>Bản nháp (Ẩn)</option>
                </select>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <input className="input-field" placeholder="Tác giả" value={newNews.tac_gia} onChange={(e) => setNewNews({ ...newNews, tac_gia: e.target.value })} />
                <input className="input-field" placeholder="Thời gian đọc (vd: 4 phút đọc)" value={newNews.thoi_gian_doc} onChange={(e) => setNewNews({ ...newNews, thoi_gian_doc: e.target.value })} />
              </div>
              <label style={{ fontSize: 12, fontWeight: 700, display: "block", marginBottom: 4 }}>Ảnh đại diện bài viết (tải file hoặc nhập URL)</label>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <input
                  className="input-field"
                  style={{ marginBottom: 0, flex: 1 }}
                  placeholder="URL / Đường dẫn hình ảnh đại diện"
                  value={newNews.hinh_anh}
                  onChange={(e) => setNewNews({ ...newNews, hinh_anh: e.target.value })}
                />
                <label className="btn-detail-pill" style={{ cursor: "pointer", whiteSpace: "nowrap", padding: "8px 10px" }}>
                  📁 Chọn ảnh
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 4 * 1024 * 1024) {
                        showToast("Ảnh tối đa 4MB.");
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === "string") {
                          setNewNews((prev) => ({ ...prev, hinh_anh: reader.result }));
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>
              {newNews.hinh_anh && (
                <div style={{ marginBottom: 10, borderRadius: 12, overflow: "hidden", border: "1px solid var(--border)", background: "#fff" }}>
                  <img src={newNews.hinh_anh} alt="Xem trước ảnh bài viết" style={{ width: "100%", height: 140, objectFit: "cover", display: "block" }} />
                </div>
              )}
              <textarea className="input-field" rows={5} required placeholder="Nội dung chi tiết bài viết *" value={newNews.noi_dung} onChange={(e) => setNewNews({ ...newNews, noi_dung: e.target.value })} />
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, marginBottom: 8, cursor: "pointer" }}>
                <input type="checkbox" checked={Boolean(newNews.noi_bat)} onChange={(e) => setNewNews({ ...newNews, noi_bat: e.target.checked })} style={{ accentColor: "var(--green-main)" }} />
                Đánh dấu bài viết nổi bật
              </label>
              <label style={{ fontSize: 12, fontWeight: 700, display: "block", marginBottom: 4 }}>Gắn thẻ đặc sản liên quan</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                {allSpecs.map((sp) => {
                  const checked = (newNews.relatedProductIds || []).includes(sp.ma_dac_san);
                  return (
                    <label key={sp.ma_dac_san} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, background: checked ? "#dcfce7" : "#f3f4f6", color: checked ? "var(--green-dark)" : "var(--ink)", padding: "4px 9px", borderRadius: 999, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        style={{ accentColor: "var(--green-main)" }}
                        checked={checked}
                        onChange={() => {
                          const cur = newNews.relatedProductIds || [];
                          const next = checked ? cur.filter((x) => x !== sp.ma_dac_san) : [...cur, sp.ma_dac_san];
                          setNewNews({ ...newNews, relatedProductIds: next });
                        }}
                      />
                      <span>{sp.ten_dac_san}</span>
                    </label>
                  );
                })}
              </div>
              <button className="btn-auth-submit" type="submit" style={{ padding: 9 }}>{editingNewsId ? "Cập nhật bài viết" : "Đăng bài"}</button>
            </form>
          )}
          {allNews
            .filter((n) => !adminSearch.trim() || n.tieu_de.toLowerCase().includes(adminSearch.trim().toLowerCase()))
            .map((n) => (
              <div key={n.ma_tin_tuc} className="admin-card" style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
                <img src={n.hinh_anh} alt={n.tieu_de} style={{ width: 68, height: 54, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, lineHeight: 1.25 }}>{n.tieu_de}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 3 }}>
                    {n.danh_muc_tin || "Đặc sản"} · {n.tac_gia || "Ban biên tập Đất Mũi"} · {formatDate(n.ngay_dang)} · 👁 {n.luot_xem || 0}
                  </div>
                  <div style={{ display: "flex", gap: 4, marginTop: 3 }}>
                    <span style={{ display: "inline-block", background: n.trang_thai === 0 ? "#fef3c7" : "#dcfce7", color: n.trang_thai === 0 ? "#92400e" : "#15803d", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 999 }}>
                      {n.trang_thai === 0 ? "Bản nháp" : "Đã đăng"}
                    </span>
                    {n.noi_bat && (
                      <span style={{ display: "inline-block", background: "#e0f2fe", color: "#0369a1", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 999 }}>Nổi bật</span>
                    )}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="btn-sq-edit" onClick={() => { setEditingNewsId(n.ma_tin_tuc); setNewNews({ tieu_de: n.tieu_de, tom_tat: n.tom_tat || "", hinh_anh: n.hinh_anh || "/images/tin_tuc_le_hoi.jpg", danh_muc_tin: n.danh_muc_tin || "Đặc sản", tac_gia: n.tac_gia || "Ban biên tập Đất Mũi", thoi_gian_doc: n.thoi_gian_doc || "4 phút đọc", noi_bat: Boolean(n.noi_bat), trang_thai: n.trang_thai === undefined ? 1 : Number(n.trang_thai), noi_dung: n.noi_dung, relatedProductIds: n.relatedProductIds || [] }); setShowAddPanel("tin-tuc"); }}><Icon name="edit" size={13} /></button>
                  <button
                    className="btn-sq-del"
                    onClick={() => {
                      if (window.confirm(`Bạn có chắc muốn xóa bài viết "${n.tieu_de}"?`)) {
                        adminDelete("tin-tuc", n.ma_tin_tuc, "Đã xóa tin tức");
                      }
                    }}
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {adminTab === "danh-gia" && (
        <div>
          <div style={{ background: "linear-gradient(135deg, #2e8b3c, #14532d)", color: "#fff", borderRadius: 14, padding: "12px 14px", marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="star" size={18} />
            <span style={{ fontSize: 15.5, fontWeight: 800 }}>Quản lý Đánh giá</span>
          </div>
          <div className="input-icon-wrap" style={{ background: "#fff" }}>
            <Icon name="search" size={15} color="var(--muted)" />
            <input placeholder="Tìm đánh giá..." value={adminSearch} onChange={(e) => setAdminSearch(e.target.value)} />
          </div>
          <select className="input-field" style={{ background: "#fff" }} value={reviewFilterProd} onChange={(e) => setReviewFilterProd(e.target.value)}>
            <option value="all">Tất cả sản phẩm</option>
            {allSpecs.map((s) => <option key={s.ma_dac_san} value={String(s.ma_dac_san)}>{s.ten_dac_san}</option>)}
          </select>
          {allReviews
            .filter((r) => (reviewFilterProd === "all" || String(r.ma_dac_san) === String(reviewFilterProd)) && (!adminSearch.trim() || r.noi_dung.toLowerCase().includes(adminSearch.trim().toLowerCase()) || (r.ten_nguoi_gui || "").toLowerCase().includes(adminSearch.trim().toLowerCase())))
            .map((r) => (
              <div key={r.ma_danh_gia} className="admin-card" style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 8 }}>
                <span style={{ width: 34, height: 34, borderRadius: "50%", background: "var(--green-soft)", color: "var(--green-dark)", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon name="user" size={17} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ fontSize: 13 }}>{r.ten_nguoi_gui}</strong>
                    <button className="btn-sq-del" onClick={() => adminDelete("danh-gia", r.ma_danh_gia, "Đã xóa đánh giá & cập nhật điểm sao!")}><Icon name="trash" size={13} /></button>
                  </div>
                  <div style={{ color: "#f59e0b", fontSize: 12 }}>{"★".repeat(r.so_sao)}</div>
                  <div style={{ fontSize: 11, color: "var(--green-main)", fontWeight: 700, marginTop: 2 }}>Sản phẩm: {r.ten_dac_san}</div>
                  <p style={{ fontSize: 12, marginTop: 3 }}>{r.noi_dung}</p>
                  <div style={{ fontSize: 10.5, color: "var(--muted)", marginTop: 3 }}>{r.thoi_gian_hien_thi || formatDate(r.ngay_gui)}</div>
                </div>
              </div>
            ))}
        </div>
      )}
    </AdminShell>
  );
}
