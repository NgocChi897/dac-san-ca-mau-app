import { useEffect, useRef, useState } from "react";
import { Icon } from "../../components/Icons";
import { BrandLogo } from "../../components/BrandLogo";
import { forgotPasswordApi, resetPasswordApi } from "../../api/apiClient";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function isStrongPassword(pw) {
  const s = String(pw || "");
  return s.length >= 6 && /[a-zA-Z]/.test(s) && /\d/.test(s);
}

export function AccountAuthPage({
  mode,
  loginForm,
  setLoginForm,
  regForm,
  setRegForm,
  handleUserLogin,
  handleRegister,
  handleGoogleCredential,
  setPage,
  showToast,
}) {
  const [showPass, setShowPass] = useState(false);
  const [showRegPass1, setShowRegPass1] = useState(false);
  const [showRegPass2, setShowRegPass2] = useState(false);
  const [authError, setAuthError] = useState("");
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotPass, setForgotPass] = useState("");
  const [forgotPass2, setForgotPass2] = useState("");
  const [forgotBusy, setForgotBusy] = useState(false);
  const googleBtnRef = useRef(null);

  useEffect(() => {
    setAuthError("");
  }, [mode]);

  useEffect(() => {
    if (mode !== "login" || !GOOGLE_CLIENT_ID || !googleBtnRef.current) return;
    let cancelled = false;
    const tryInit = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return false;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response?.credential) handleGoogleCredential(response.credential);
        },
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text: "signin_with",
        locale: "vi",
        width: 280,
      });
      return true;
    };
    if (!tryInit()) {
      const t = setInterval(() => {
        if (tryInit()) clearInterval(t);
      }, 400);
      return () => {
        cancelled = true;
        clearInterval(t);
      };
    }
    return () => {
      cancelled = true;
    };
  }, [mode, handleGoogleCredential]);

  function submitLogin(e) {
    e.preventDefault();
    setAuthError("");
    if (!isValidEmail(loginForm.email)) {
      setAuthError("Định dạng email không hợp lệ.");
      return;
    }
    if (!loginForm.mat_khau || loginForm.mat_khau.length < 6) {
      setAuthError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }
    handleUserLogin(e, setAuthError);
  }

  function submitRegister(e) {
    e.preventDefault();
    setAuthError("");
    if (regForm.ho_ten.trim().length < 2) {
      setAuthError("Họ và tên phải có ít nhất 2 ký tự.");
      return;
    }
    if (!isValidEmail(regForm.email)) {
      setAuthError("Định dạng email không hợp lệ.");
      return;
    }
    if (!isStrongPassword(regForm.mat_khau)) {
      setAuthError("Mật khẩu phải từ 6 ký tự trở lên, bao gồm cả chữ và số.");
      return;
    }
    if (regForm.mat_khau !== regForm.xac_nhan) {
      setAuthError("Mật khẩu xác nhận không khớp.");
      return;
    }
    handleRegister(e, setAuthError);
  }

  async function submitSendOtp(e) {
    e.preventDefault();
    setAuthError("");
    if (!isValidEmail(forgotEmail)) {
      setAuthError("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }
    setForgotBusy(true);
    const { ok, data } = await forgotPasswordApi(forgotEmail);
    setForgotBusy(false);
    if (!ok) {
      setAuthError(data.error || "Không thể gửi mã OTP.");
      return;
    }
    showToast(data.message);
    setForgotStep(2);
  }

  async function submitResetPassword(e) {
    e.preventDefault();
    setAuthError("");
    if (!forgotOtp.trim() || forgotOtp.trim().length < 6) {
      setAuthError("Vui lòng nhập đầy đủ mã OTP 6 chữ số.");
      return;
    }
    if (!isStrongPassword(forgotPass)) {
      setAuthError("Mật khẩu mới phải từ 6 ký tự trở lên, gồm cả chữ và số.");
      return;
    }
    if (forgotPass !== forgotPass2) {
      setAuthError("Mật khẩu xác nhận không khớp.");
      return;
    }
    setForgotBusy(true);
    const { ok, data } = await resetPasswordApi({
      email: forgotEmail,
      otp: forgotOtp.trim(),
      mat_khau_moi: forgotPass,
    });
    setForgotBusy(false);
    if (!ok) {
      setAuthError(data.error || "Không thể đặt lại mật khẩu.");
      return;
    }
    showToast(data.message);
    setForgotStep(1);
    setForgotOtp("");
    setForgotPass("");
    setForgotPass2("");
    setPage("login");
  }

  if (mode === "forgot") {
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
            <Icon name="lock" size={24} color="#1b5e20" />
          </div>
          <h2 style={{ textAlign: "center", fontSize: 20, fontWeight: 900, color: "var(--green-dark)" }}>Quên mật khẩu</h2>
          <p style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", margin: "5px 0 12px", lineHeight: 1.4 }}>
            {forgotStep === 1
              ? "Nhập email đã đăng ký để nhận mã xác thực OTP"
              : `Nhập mã OTP đã gửi tới ${forgotEmail}`}
          </p>

          {authError && (
            <div style={{ background: "#fef2f2", color: "#b91c1c", fontSize: 12, padding: "8px 10px", borderRadius: 10, marginBottom: 10 }}>
              {authError}
            </div>
          )}

          {forgotStep === 1 ? (
            <form onSubmit={submitSendOtp}>
              <div className="input-two-line">
                <Icon name="mail" size={17} color="var(--muted)" />
                <div className="field-col">
                  <label>Email tài khoản *</label>
                  <input type="email" required placeholder="ngocchi29122001@gmail.com" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} />
                </div>
              </div>
              <button className="btn-auth-submit" type="submit" disabled={forgotBusy}>
                {forgotBusy ? "Đang gửi OTP..." : "Gửi mã OTP qua Email"}
              </button>
            </form>
          ) : (
            <form onSubmit={submitResetPassword}>
              <div className="input-two-line">
                <Icon name="shield" size={17} color="var(--muted)" />
                <div className="field-col">
                  <label>Mã OTP (6 chữ số) *</label>
                  <input required maxLength={6} placeholder="Ví dụ: 123456" value={forgotOtp} onChange={(e) => setForgotOtp(e.target.value)} />
                </div>
              </div>
              <div className="input-two-line">
                <Icon name="lock" size={17} color="var(--muted)" />
                <div className="field-col">
                  <label>Mật khẩu mới *</label>
                  <input type="password" required placeholder="Tối thiểu 6 ký tự, gồm chữ và số" value={forgotPass} onChange={(e) => setForgotPass(e.target.value)} />
                </div>
              </div>
              <div className="input-two-line">
                <Icon name="lock" size={17} color="var(--muted)" />
                <div className="field-col">
                  <label>Xác nhận mật khẩu mới *</label>
                  <input type="password" required placeholder="Nhập lại mật khẩu mới" value={forgotPass2} onChange={(e) => setForgotPass2(e.target.value)} />
                </div>
              </div>
              <button className="btn-auth-submit" type="submit" disabled={forgotBusy}>
                {forgotBusy ? "Đang cập nhật..." : "Xác nhận đổi mật khẩu"}
              </button>
              <button
                type="button"
                onClick={() => setForgotStep(1)}
                style={{ width: "100%", marginTop: 8, padding: 8, borderRadius: 999, border: "1px solid var(--border)", background: "#fff", color: "var(--muted)", fontWeight: 700, cursor: "pointer" }}
              >
                Gửi lại mã OTP
              </button>
            </form>
          )}

          <div style={{ textAlign: "center", marginTop: 14, fontSize: 12.5 }}>
            <button style={{ border: "none", background: "none", color: "var(--green-main)", fontWeight: 800, cursor: "pointer" }} onClick={() => setPage("login")}>
              &lt; Quay lại đăng nhập
            </button>
          </div>
        </div>
      </div>
    );
  }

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
          {authError && (
            <div style={{ background: "#fef2f2", color: "#b91c1c", fontSize: 12, padding: "8px 10px", borderRadius: 10, marginBottom: 10 }}>
              {authError}
            </div>
          )}
          <form onSubmit={submitRegister}>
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

        {authError && (
          <div style={{ background: "#fef2f2", color: "#b91c1c", fontSize: 12, padding: "8px 10px", borderRadius: 10, marginBottom: 10 }}>
            {authError}
          </div>
        )}

        <form onSubmit={submitLogin}>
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
            <button type="button" style={{ border: "none", background: "none", color: "var(--green-main)", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }} onClick={() => setPage("forgot")}>
              Quên mật khẩu?
            </button>
          </div>
          <button className="btn-auth-submit" type="submit"><Icon name="login" size={17} /> Đăng nhập</button>
        </form>

        <div className="auth-divider">Hoặc đăng nhập bằng</div>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
          {GOOGLE_CLIENT_ID ? (
            <div ref={googleBtnRef} />
          ) : (
            <button
              type="button"
              onClick={() => showToast("Chưa cấu hình VITE_GOOGLE_CLIENT_ID cho Google OAuth.")}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: 999,
                border: "1px solid var(--border)",
                background: "#fff",
                color: "var(--ink)",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.77 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.91 6.16-4.91z"/><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-1.99 3.72-4.92 3.72-8.69z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#34A853" d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.7-2.87c-1.08.72-2.45 1.16-4.23 1.16-2.86 0-5.29-2.31-6.16-4.91L2.18 16.3C3.99 20.53 7.7 23 12 23z"/></svg>
              Tiếp tục với Google
            </button>
          )}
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
