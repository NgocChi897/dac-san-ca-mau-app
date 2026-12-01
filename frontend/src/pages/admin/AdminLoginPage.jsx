import { useState } from "react";
import { Icon } from "../../components/Icons";
import { BrandLogo } from "../../components/BrandLogo";

export function AdminLoginPage({
  adminLoginForm,
  setAdminLoginForm,
  handleAdminLogin,
  setPage,
}) {
  const [showAdminPass, setShowAdminPass] = useState(false);

  return (
    <div className="auth-scenic" style={{ paddingBottom: 0, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div>
        <div className="auth-top-img" style={{ backgroundImage: "url(/images/banner_datmui.png)", height: 196 }}>
          <div className="auth-top-overlay" />
          <div style={{ position: "relative", zIndex: 2, paddingTop: 6 }}>
            <BrandLogo size={78} center />
          </div>
        </div>

        <div className="auth-card" style={{ marginTop: -30 }}>
          <div className="auth-badge" style={{ background: "transparent", border: "none", boxShadow: "none", top: -26 }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#1b6b2f">
              <path d="M12 2L4 5.5v6c0 5.2 3.4 9.9 8 11.5 4.6-1.6 8-6.3 8-11.5v-6L12 2z" />
              <circle cx="11" cy="9.5" r="2.2" fill="#fff" />
              <path d="M7.5 15.5c0-1.9 1.6-3.2 3.5-3.2.8 0 1.6.2 2.2.7" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="17.5" cy="17.5" r="4" fill="#fff" />
              <circle cx="17.5" cy="17.5" r="2.3" fill="none" stroke="#1b6b2f" strokeWidth="1.6" strokeDasharray="1.8 1.2" />
            </svg>
          </div>
          <h2 style={{ textAlign: "center", fontSize: 19.5, fontWeight: 900, color: "var(--green-dark)" }}>Đăng nhập Quản trị viên</h2>
          <p style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", margin: "5px 0 12px", lineHeight: 1.4 }}>
            Vui lòng nhập thông tin để truy cập<br />hệ thống quản trị
          </p>
          <div className="role-switch" role="tablist" aria-label="Chọn vai trò đăng nhập">
            <button type="button" onClick={() => setPage("login")}>
              <Icon name="user" size={14} /> Khách du lịch
            </button>
            <button type="button" className="active" onClick={() => setPage("adminLogin")}>
              <Icon name="shield" size={14} /> Quản trị viên
            </button>
          </div>
          <form onSubmit={handleAdminLogin}>
            <div className="input-icon-wrap" style={{ background: "#f9fafb", padding: "10px 12px" }}>
              <Icon name="user" size={16} color="var(--green-dark)" filled />
              <span style={{ color: "#d1d5db" }}>|</span>
              <input required placeholder="Tên đăng nhập" value={adminLoginForm.ten_dang_nhap} onChange={(e) => setAdminLoginForm({ ...adminLoginForm, ten_dang_nhap: e.target.value })} />
            </div>
            <div className="input-icon-wrap" style={{ background: "#f9fafb", padding: "10px 12px" }}>
              <Icon name="lock" size={16} color="var(--green-dark)" filled />
              <span style={{ color: "#d1d5db" }}>|</span>
              <input type={showAdminPass ? "text" : "password"} required placeholder="Mật khẩu" value={adminLoginForm.mat_khau} onChange={(e) => setAdminLoginForm({ ...adminLoginForm, mat_khau: e.target.value })} />
              <button type="button" style={{ border: "none", background: "none", cursor: "pointer", color: "var(--muted)", display: "inline-flex" }} onClick={() => setShowAdminPass(!showAdminPass)}>
                <Icon name={showAdminPass ? "eye" : "eyeOff"} size={16} />
              </button>
            </div>
            <button className="btn-auth-submit" type="submit" style={{ marginTop: 6 }}><Icon name="login" size={17} /> Đăng nhập</button>
          </form>
          <div className="auth-divider" style={{ marginBottom: 6 }} />
          <div style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", lineHeight: 1.4 }}>
            Hệ thống quản trị<br />Đặc sản Cà Mau
          </div>
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 14 }}>
        <img src="/images/mam_dac_san_footer.jpg" alt="Đặc sản Cà Mau" style={{ width: "100%", height: 118, objectFit: "cover", display: "block", borderTopLeftRadius: 24, borderTopRightRadius: 24 }} />
        <button
          type="button"
          onClick={() => setPage("home")}
          style={{ position: "absolute", bottom: 8, right: 10, background: "rgba(255,255,255,0.88)", border: "1px solid var(--border)", borderRadius: 999, padding: "4px 10px", fontSize: 11, fontWeight: 700, color: "var(--green-dark)", cursor: "pointer" }}
        >
          ‹ Trang chủ
        </button>
      </div>
    </div>
  );
}
