import { useState, useEffect } from "react";
import { Icon } from "../../components/Icons";
import { BrandLogo } from "../../components/BrandLogo";
import { UserAvatar } from "../../components/UserAvatar";
import { formatDate } from "../../api/apiClient";

const PRESET_AVATARS = [
  "/images/cua_camau.jpg",
  "/images/banner_datmui.png",
  "/images/banner_song_nuoc.png",
  "/images/logo_camau.png",
];

export function ProfilePage({
  user,
  onUpdateProfile,
  onChangePassword,
  handleUserLogout,
  setPage,
}) {
  const [profileForm, setProfileForm] = useState({
    ho_ten: user?.ho_ten || "",
    so_dien_thoai: user?.so_dien_thoai || "",
    avatar: user?.avatar || "",
  });
  const [passForm, setPassForm] = useState({
    mat_khau_cu: "",
    mat_khau_moi: "",
    xac_nhan: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [profileErr, setProfileErr] = useState("");
  const [passErr, setPassErr] = useState("");

  useEffect(() => {
    if (user) {
      setProfileForm({
        ho_ten: user.ho_ten || "",
        so_dien_thoai: user.so_dien_thoai || "",
        avatar: user.avatar || "",
      });
    }
  }, [user]);

  if (!user) return null;

  async function submitProfile(e) {
    e.preventDefault();
    setProfileErr("");
    if (profileForm.ho_ten.trim().length < 2) {
      setProfileErr("Họ và tên phải có ít nhất 2 ký tự.");
      return;
    }
    if (profileForm.so_dien_thoai && !/^[0-9+\s.-]{8,15}$/.test(profileForm.so_dien_thoai.trim())) {
      setProfileErr("Số điện thoại không hợp lệ (8–15 chữ số).");
      return;
    }
    setSavingProfile(true);
    const err = await onUpdateProfile(profileForm);
    setSavingProfile(false);
    if (err) setProfileErr(err);
  }

  async function submitPassword(e) {
    e.preventDefault();
    setPassErr("");
    if (!passForm.mat_khau_cu) {
      setPassErr("Vui lòng nhập mật khẩu hiện tại.");
      return;
    }
    if (passForm.mat_khau_moi.length < 6 || !/[a-zA-Z]/.test(passForm.mat_khau_moi) || !/\d/.test(passForm.mat_khau_moi)) {
      setPassErr("Mật khẩu mới phải từ 6 ký tự trở lên, gồm cả chữ và số.");
      return;
    }
    if (passForm.mat_khau_moi !== passForm.xac_nhan) {
      setPassErr("Mật khẩu xác nhận không khớp.");
      return;
    }
    setSavingPass(true);
    const err = await onChangePassword(passForm);
    setSavingPass(false);
    if (err) {
      setPassErr(err);
    } else {
      setPassForm({ mat_khau_cu: "", mat_khau_moi: "", xac_nhan: "" });
    }
  }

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
            <button className="btn-detail-pill" style={{ background: "#fff" }} onClick={handleUserLogout}>
              Đăng xuất
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
            <UserAvatar user={{ ...user, avatar: profileForm.avatar }} size={28} circleSize={52} />
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 900, color: "var(--green-dark)" }}>{user.ho_ten}</h1>
              <div style={{ fontSize: 12, color: "var(--ink)", fontWeight: 600 }}>{user.email}</div>
              {user.ngay_tao && (
                <div style={{ fontSize: 11, color: "var(--muted)" }}>Thành viên từ {formatDate(user.ngay_tao)}</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card-white">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: "var(--green-dark)" }}>Thông tin hồ sơ</h3>
          <button type="button" className="btn-detail-pill" onClick={() => setPage("fav")}>❤️ Đặc sản đã lưu</button>
        </div>
        {profileErr && <div style={{ background: "#fef2f2", color: "#b91c1c", fontSize: 12, padding: "8px 10px", borderRadius: 10, marginBottom: 10 }}>{profileErr}</div>}
        <form onSubmit={submitProfile}>
          <div className="input-two-line">
            <Icon name="user" size={17} color="var(--muted)" />
            <div className="field-col">
              <label>Họ và tên *</label>
              <input required value={profileForm.ho_ten} onChange={(e) => setProfileForm({ ...profileForm, ho_ten: e.target.value })} />
            </div>
          </div>
          <div className="input-two-line" style={{ background: "#f3f4f6" }}>
            <Icon name="mail" size={17} color="var(--muted)" />
            <div className="field-col">
              <label>Email (không thay đổi)</label>
              <input value={user.email} disabled style={{ color: "var(--muted)" }} />
            </div>
          </div>
          <div className="input-two-line">
            <Icon name="phone" size={17} color="var(--muted)" />
            <div className="field-col">
              <label>Số điện thoại</label>
              <input placeholder="Ví dụ: 0912345678" value={profileForm.so_dien_thoai} onChange={(e) => setProfileForm({ ...profileForm, so_dien_thoai: e.target.value })} />
            </div>
          </div>
          <div className="input-two-line">
            <Icon name="user" size={17} color="var(--muted)" />
            <div className="field-col">
              <label>URL Ảnh đại diện (Avatar)</label>
              <input placeholder="https://... hoặc chọn ảnh gợi ý bên dưới" value={profileForm.avatar} onChange={(e) => setProfileForm({ ...profileForm, avatar: e.target.value })} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "6px 0 12px" }}>
            <span style={{ fontSize: 11.5, color: "var(--muted)" }}>Chọn nhanh:</span>
            {PRESET_AVATARS.map((img) => (
              <button
                key={img}
                type="button"
                onClick={() => setProfileForm({ ...profileForm, avatar: img })}
                style={{
                  border: profileForm.avatar === img ? "2px solid var(--green-main)" : "1px solid var(--border)",
                  borderRadius: "50%",
                  padding: 1,
                  background: "#fff",
                  cursor: "pointer",
                }}
              >
                <img src={img} alt="avatar" style={{ width: 28, height: 28, borderRadius: "50%", objectFit: "cover", display: "block" }} />
              </button>
            ))}
          </div>
          <button className="btn-auth-submit" type="submit" disabled={savingProfile}>
            {savingProfile ? "Đang lưu..." : "Lưu thông tin hồ sơ"}
          </button>
        </form>
      </div>

      <div className="card-white">
        <h3 style={{ fontSize: 15, fontWeight: 800, color: "var(--green-dark)", marginBottom: 10 }}>Đổi mật khẩu</h3>
        {passErr && <div style={{ background: "#fef2f2", color: "#b91c1c", fontSize: 12, padding: "8px 10px", borderRadius: 10, marginBottom: 10 }}>{passErr}</div>}
        <form onSubmit={submitPassword}>
          <div className="input-two-line">
            <Icon name="lock" size={17} color="var(--muted)" />
            <div className="field-col">
              <label>Mật khẩu hiện tại *</label>
              <input type="password" required placeholder="Nhập mật khẩu cũ" value={passForm.mat_khau_cu} onChange={(e) => setPassForm({ ...passForm, mat_khau_cu: e.target.value })} />
            </div>
          </div>
          <div className="input-two-line">
            <Icon name="lock" size={17} color="var(--muted)" />
            <div className="field-col">
              <label>Mật khẩu mới *</label>
              <input type="password" required placeholder="Tối thiểu 6 ký tự, gồm chữ và số" value={passForm.mat_khau_moi} onChange={(e) => setPassForm({ ...passForm, mat_khau_moi: e.target.value })} />
            </div>
          </div>
          <div className="input-two-line">
            <Icon name="lock" size={17} color="var(--muted)" />
            <div className="field-col">
              <label>Xác nhận mật khẩu mới *</label>
              <input type="password" required placeholder="Nhập lại mật khẩu mới" value={passForm.xac_nhan} onChange={(e) => setPassForm({ ...passForm, xac_nhan: e.target.value })} />
            </div>
          </div>
          <button className="btn-auth-submit" type="submit" disabled={savingPass} style={{ background: "var(--green-dark)" }}>
            {savingPass ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
          </button>
        </form>
      </div>
    </div>
  );
}
