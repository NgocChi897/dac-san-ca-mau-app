import { Icon } from "./Icons";
import { BrandLogo } from "./BrandLogo";

const MENU_SECTIONS = [
  { key: "dac-san", icon: "utensils", label: "Quản lý Đặc sản", subs: [{ label: "Thêm / Sửa / Xóa", tab: "dac-san" }, { label: "Hướng dẫn chế biến", tab: "che-bien" }] },
  { key: "danh-muc", icon: "listChecks", label: "Quản lý Danh mục", subs: [{ label: "Thêm / Sửa / Xóa", tab: "danh-muc" }] },
  { key: "dia-diem", icon: "mapPin", label: "Quản lý Địa điểm mua", subs: [{ label: "Thêm / Sửa / Xóa", tab: "dia-diem" }] },
  { key: "tin-tuc", icon: "news", label: "Quản lý Tin tức", subs: [{ label: "Đăng / Xóa bài viết", tab: "tin-tuc" }] },
  { key: "danh-gia", icon: "user", label: "Quản lý Đánh giá", subs: [{ label: "Xem / Xóa đánh giá", tab: "danh-gia" }] },
];

export function AdminShell({
  toast,
  sidebarOpen,
  setSidebarOpen,
  adminTab,
  setAdminTab,
  openAccordions,
  toggleAcc,
  onOpenRecipe,
  onResetAddPanel,
  onLogout,
  onSwitchToGuest,
  children,
}) {
  return (
    <div className="admin-layout">
      {toast && <div className="toast">{toast}</div>}
      {sidebarOpen && <div className="drawer-backdrop" onClick={() => setSidebarOpen(false)} />}

      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div style={{ padding: "12px 12px 8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <div style={{ flex: 1, textAlign: "center", paddingLeft: 24 }}>
              <BrandLogo size={54} center />
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              aria-label="Đóng menu"
              style={{ width: 28, height: 28, borderRadius: "50%", border: "1px solid var(--border)", background: "#f8fbf7", cursor: "pointer", fontSize: 14, fontWeight: 700, color: "var(--muted)" }}
            >
              ✕
            </button>
          </div>

          <button
            className={`admin-nav-btn ${adminTab === "overview" ? "active" : ""}`}
            onClick={() => { setAdminTab("overview"); setSidebarOpen(false); }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name="home" size={16} /><span>Tổng quan</span></span>
          </button>

          {MENU_SECTIONS.map((sec) => {
            const isOpen = !!openAccordions[sec.key];
            return (
              <div key={sec.key}>
                <button className={`admin-nav-btn ${adminTab === sec.key ? "active" : ""}`} onClick={() => toggleAcc(sec.key)}>
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Icon name={sec.icon} size={16} />
                    <span>{sec.label}</span>
                  </span>
                  <Icon name={isOpen ? "chevDown" : "chevRight"} size={14} style={{ opacity: 0.7 }} />
                </button>
                {isOpen && (
                  <div className="admin-sub-list">
                    {sec.subs.map((sub) => (
                      <button
                        key={sub.label}
                        className={`admin-sub-btn ${adminTab === sub.tab ? "active" : ""}`}
                        onClick={() => {
                          if (sub.tab === "che-bien") onOpenRecipe();
                          setAdminTab(sub.tab);
                          onResetAddPanel();
                          setSidebarOpen(false);
                        }}
                      >
                        • {sub.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <button
            className="admin-nav-btn"
            onClick={() => { setSidebarOpen(false); onLogout(); }}
            style={{ marginTop: 8, color: "#374151", borderTop: "1px solid #eef3ec", borderRadius: 0, paddingTop: 12 }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name="logout" size={16} /><span>Đăng xuất</span></span>
          </button>
        </div>

        <div style={{ position: "relative", height: 132, overflow: "hidden" }}>
          <img src="/images/banner_datmui.png" alt="Cột cờ Đất Mũi" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          <svg viewBox="0 0 244 30" preserveAspectRatio="none" style={{ position: "absolute", bottom: -1, left: 0, width: "100%", height: 26 }}>
            <path d="M0,18 Q70,2 140,14 T244,8 L244,30 L0,30 Z" fill="#86efac" opacity="0.6" />
            <path d="M0,22 Q90,8 170,18 T244,14 L244,30 L0,30 Z" fill="#bbf7d0" opacity="0.85" />
          </svg>
        </div>
      </aside>

      <div className="admin-content-wrap">
        <header className="admin-topbar">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title="Mở menu quản trị"
            style={{ width: 34, height: 34, borderRadius: 9, border: "1px solid var(--border)", background: "#f8fbf7", cursor: "pointer", color: "var(--green-dark)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
          >
            <Icon name="menu" size={18} />
          </button>
          <span style={{ fontSize: 15, fontWeight: 800, color: "var(--green-dark)", textAlign: "center", flex: 1 }}>Trang Quản trị Hệ thống</span>
          <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "3px 8px", borderRadius: 999, background: "#f3f8f1", border: "1px solid var(--border)", flexShrink: 0 }}>
            <span style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--green-dark)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Icon name="user" size={13} /></span>
            <span style={{ fontSize: 11.5, fontWeight: 800, color: "var(--ink)" }}>Admin</span>
            <Icon name="chevDown" size={12} color="var(--muted)" />
          </div>
        </header>

        <main className="admin-main">{children}</main>
      </div>

      <nav className="bottom-bar" style={{ maxWidth: 480, gridTemplateColumns: "repeat(4, 1fr)" }}>
        <button className={`tab-item ${adminTab === "overview" ? "active" : ""}`} onClick={() => setAdminTab("overview")}><Icon name="home" size={19} /><span>Tổng quan</span></button>
        <button className={`tab-item ${adminTab === "dac-san" || adminTab === "dac-san-form" || adminTab === "che-bien" ? "active" : ""}`} onClick={() => setAdminTab("dac-san")}><Icon name="utensils" size={19} /><span>Đặc sản</span></button>
        <button className={`tab-item ${adminTab === "danh-muc" ? "active" : ""}`} onClick={() => setAdminTab("danh-muc")}><Icon name="listChecks" size={19} /><span>Danh mục</span></button>
        <button className="tab-item" onClick={onSwitchToGuest}><Icon name="eye" size={19} /><span>App Khách</span></button>
      </nav>
    </div>
  );
}
