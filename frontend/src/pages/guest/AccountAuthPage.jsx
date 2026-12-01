import { useState } from "react";
import { Icon } from "../../components/Icons";
import { BrandLogo } from "../../components/BrandLogo";

export function AccountAuthPage({
  mode,
  loginForm,
  setLoginForm,
  regForm,
  setRegForm,
  handleUserLogin,
  handleRegister,
  setPage,
  showToast,
}) {
  const [showPass, setShowPass] = useState(false);
  const [showRegPass1, setShowRegPass1] = useState(false);
  const [showRegPass2, setShowRegPass2] = useState(false);

  if (mode === "register") {
    return (
      <div className="auth-scenic" style={{ position: "relative", overflow: "hidden" }}>
        <div className="auth-top-img" style={{ backgroundImage: "url(/images/banner_datmui.png)" }}>
          <div className="auth-top-overlay" />
          <button className="icon-circle" style={{ position: "absolute", top: 14, left: 14, zIndex: 3 }} onClick={() => setPage("login")}>
            <Icon name="chevLeft" size={18} />
          </button>
          <div style={{ position: "relative", zIndex: 2, paddingTop: 4 }}>
            <BrandLogo size={76} center />
          </div>
          <svg className="hero-wave" viewBox="0 0 430 22" preserveAspectRatio="none">
            <path d="M0,16 Q110,2 215,12 T430,8 L430,22 L0,22 Z" fill="#eef6ea" opacity="0.9" />
          </svg>
        </div>

        <div className="auth-card">
          <div className="auth-badge" style={{ background: "#eef7eb" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="#1b5e20">
              <circle cx="10" cy="7.5" r="3.5" />
              <path d="M3 19.5c0-3.3 3.1-5.5 7-5.5 1.2 0 2.3.2 3.3.6v2.2c0 1.4.4 2.7 1.1 3.7H3v-1z" />
              <circle cx="17.5" cy="17.5" r="4.2" fill="#1b5e20" stroke="#fff" strokeWidth="1" />
              <line x1="17.5" y1="15.4" x2="17.5" y2="19.6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="15.4" y1="17.5" x2="19.6" y2="17.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </div>
          <h2 style={{ textAlign: "center", fontSize: 21, fontWeight: 900, color: "var(--green-dark)" }}>Đăng ký tài khoản</h2>
          <p style={{ textAlign: "center", fontSize: 11.5, color: "var(--muted)", margin: "4px 0 6px", lineHeight: 1.4 }}>
            Tham gia cùng Đặc sản Cà Mau<br />để khám phá và lưu giữ những đặc sản yêu thích!
          </p>
          <div style={{ textAlign: "center", marginBottom: 12 }}>
            <Icon name="leaf" size={16} color="var(--green-main)" filled />
          </div>
          <form onSubmit={handleRegister}>
            <div className="input-two-line">
              <Icon name="user" size={17} color="var(--muted)" />
              <div className="field-col">
                <label>Họ và tên *</label>
                <input required placeholder="Ví dụ: Nguyễn Văn A" value={regForm.ho_ten} onChange={(e) => setRegForm({ ...regForm, ho_ten: e.target.value })} />
              </div>
            </div>
            <div className="input-two-line">
              <Icon name="mail" size={17} color="var(--muted)" />
              <div className="field-col">
                <label>Email *</label>
                <input type="email" required placeholder="Ví dụ: nguyenvana@gmail.com" value={regForm.email} onChange={(e) => setRegForm({ ...regForm, email: e.target.value })} />
              </div>
            </div>
            <div className="input-two-line">
              <Icon name="lock" size={17} color="var(--muted)" />
              <div className="field-col">
                <label>Mật khẩu *</label>
                <input type={showRegPass1 ? "text" : "password"} required placeholder="Tối thiểu 6 ký tự, bao gồm chữ và số" value={regForm.mat_khau} onChange={(e) => setRegForm({ ...regForm, mat_khau: e.target.value })} />
              </div>
              <button type="button" style={{ border: "none", background: "none", cursor: "pointer", color: "var(--muted)", display: "inline-flex" }} onClick={() => setShowRegPass1(!showRegPass1)}>
                <Icon name={showRegPass1 ? "eye" : "eyeOff"} size={16} />
              </button>
            </div>
            <div className="input-two-line">
              <Icon name="lock" size={17} color="var(--muted)" />
              <div className="field-col">
                <label>Xác nhận mật khẩu *</label>
                <input type={showRegPass2 ? "text" : "password"} required placeholder="Nhập lại mật khẩu" value={regForm.xac_nhan} onChange={(e) => setRegForm({ ...regForm, xac_nhan: e.target.value })} />
              </div>
              <button type="button" style={{ border: "none", background: "none", cursor: "pointer", color: "var(--muted)", display: "inline-flex" }} onClick={() => setShowRegPass2(!showRegPass2)}>
                <Icon name={showRegPass2 ? "eye" : "eyeOff"} size={16} />
              </button>
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--ink)", margin: "6px 0 12px" }}>
              <input type="checkbox" required defaultChecked style={{ accentColor: "var(--green-main)" }} /> Tôi đồng ý với <span style={{ color: "var(--green-main)", textDecoration: "underline" }}>Điều khoản sử dụng</span> và <span style={{ color: "var(--green-main)", textDecoration: "underline" }}>Chính sách bảo mật</span>
            </label>
            <button className="btn-auth-submit" type="submit"><Icon name="userPlus" size={17} /> Đăng ký ngay</button>
          </form>
          <div className="auth-divider">Hoặc</div>
          <button
            type="button"
            onClick={() => setPage("login")}
            style={{ width: "100%", padding: 10, borderRadius: 999, border: "1.5px solid var(--green-main)", background: "#fff", color: "var(--green-dark)", fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}
          >
            <Icon name="login" size={16} /> Đăng nhập ngay
          </button>
          <div style={{ textAlign: "center", marginTop: 12, fontSize: 12.5 }}>
            Đã có tài khoản?{" "}
            <button style={{ border: "none", background: "none", color: "var(--green-main)", fontWeight: 800, cursor: "pointer" }} onClick={() => setPage("login")}>
              Đăng nhập &gt;
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-scenic" style={{ position: "relative", overflow: "hidden" }}>
      <div className="auth-top-img" style={{ backgroundImage: "url(/images/banner_datmui.png)" }}>
        <div className="auth-top-overlay" />
        <button className="icon-circle" style={{ position: "absolute", top: 14, left: 14, zIndex: 3 }} onClick={() => setPage("home")}>
          <Icon name="chevLeft" size={18} />
        </button>
        <div style={{ position: "relative", zIndex: 2, paddingTop: 4 }}>
          <BrandLogo size={76} center />
        </div>
        <svg className="hero-wave" viewBox="0 0 430 22" preserveAspectRatio="none">
          <path d="M0,16 Q110,2 215,12 T430,8 L430,22 L0,22 Z" fill="#eef6ea" opacity="0.9" />
        </svg>
      </div>

      <div className="auth-card">
        <div className="auth-badge" style={{ background: "#eef7eb" }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="#1b5e20">
            <circle cx="10" cy="7.5" r="3.5" />
            <path d="M3 19.5c0-3.3 3.1-5.5 7-5.5 1.2 0 2.3.2 3.3.6v2.2c0 1.4.4 2.7 1.1 3.7H3v-1z" />
            <path d="M17.5 12l4 1.6v3.2c0 2.6-1.7 4.7-4 5.4-2.3-.7-4-2.8-4-5.4v-3.2l4-1.6z" fill="#1b5e20" stroke="#fff" strokeWidth="1" />
            <polyline points="15.8 17 17.1 18.3 19.4 15.8" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 style={{ textAlign: "center", fontSize: 21, fontWeight: 900, color: "var(--green-dark)" }}>Đăng nhập tài khoản</h2>
        <p style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", margin: "5px 0 12px", lineHeight: 1.4 }}>
          Khám phá và lưu giữ những đặc sản yêu thích<br />của Cà Mau
        </p>
        <div className="role-switch" role="tablist" aria-label="Chọn vai trò đăng nhập">
          <button type="button" className="active" onClick={() => setPage("login")}>
            <Icon name="user" size={14} /> Khách du lịch
          </button>
          <button type="button" onClick={() => setPage("adminLogin")}>
            <Icon name="shield" size={14} /> Quản trị viên
          </button>
        </div>
        <form onSubmit={handleUserLogin}>
          <div className="input-icon-wrap" style={{ background: "#fff", padding: "10px 12px" }}>
            <Icon name="mail" size={16} color="var(--muted)" />
            <input type="email" required placeholder="Email của bạn" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} />
          </div>
          <div className="input-icon-wrap" style={{ background: "#fff", padding: "10px 12px" }}>
            <Icon name="lock" size={16} color="var(--muted)" />
            <input type={showPass ? "text" : "password"} required placeholder="Mật khẩu" value={loginForm.mat_khau} onChange={(e) => setLoginForm({ ...loginForm, mat_khau: e.target.value })} />
            <button type="button" style={{ border: "none", background: "none", cursor: "pointer", color: "var(--muted)", display: "inline-flex" }} onClick={() => setShowPass(!showPass)}><Icon name={showPass ? "eye" : "eyeOff"} size={16} /></button>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, marginBottom: 14 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--ink)" }}>
              <input type="checkbox" defaultChecked style={{ accentColor: "var(--green-main)" }} /> Ghi nhớ đăng nhập
            </label>
            <button type="button" style={{ border: "none", background: "none", color: "var(--green-main)", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }} onClick={() => showToast("Tài khoản demo: ngocchi29122001@gmail.com / 123456")}>
              Quên mật khẩu?
            </button>
          </div>
          <button className="btn-auth-submit" type="submit"><Icon name="login" size={17} /> Đăng nhập</button>
        </form>

        <div className="auth-divider">Hoặc đăng nhập bằng</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 14 }}>
          <button className="social-circle" aria-label="Google" onClick={() => showToast("Vui lòng đăng nhập bằng Email")}>
            <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.77 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.91 6.16-4.91z"/><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-1.99 3.72-4.92 3.72-8.69z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#34A853" d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.7-2.87c-1.08.72-2.45 1.16-4.23 1.16-2.86 0-5.29-2.31-6.16-4.91L2.18 16.3C3.99 20.53 7.7 23 12 23z"/></svg>
          </button>
          <button className="social-circle" aria-label="Facebook" onClick={() => showToast("Vui lòng đăng nhập bằng Email")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99C18.34 21.13 22 16.99 22 12z"/></svg>
          </button>
          <button className="social-circle" style={{ color: "#111" }} aria-label="Apple" onClick={() => showToast("Vui lòng đăng nhập bằng Email")}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z"/></svg>
          </button>
        </div>

        <div style={{ background: "#eef6ea", borderRadius: 12, padding: "11px", textAlign: "center", fontSize: 12.5 }}>
          Chưa có tài khoản?{" "}
          <button style={{ border: "none", background: "none", color: "var(--green-main)", fontWeight: 800, cursor: "pointer" }} onClick={() => setPage("register")}>
            Đăng ký ngay &gt;
          </button>
        </div>
      </div>
    </div>
  );
}
