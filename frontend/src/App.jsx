import { useEffect, useState } from "react";
import {
  getUserToken,
  getAdminToken,
  parsePriceNum,
  fetchPublicData,
  fetchSpecialtyDetail,
  fetchNewsDetailApi,
  fetchFavoritesApi,
  addFavoriteApi,
  removeFavoriteApi,
  userLoginApi,
  userRegisterApi,
  googleLoginApi,
  fetchProfileApi,
  updateProfileApi,
  changePasswordApi,
  submitReviewApi,
  adminLoginApi,
  fetchAdminOverviewApi,
  adminRequestApi,
} from "./api/apiClient";
import { BottomNav } from "./components/BottomNav";
import { HomePage } from "./pages/guest/HomePage";
import { SpecialtyListPage } from "./pages/guest/SpecialtyListPage";
import { SpecialtyDetailPage } from "./pages/guest/SpecialtyDetailPage";
import { FavoritesPage } from "./pages/guest/FavoritesPage";
import { NewsPage } from "./pages/guest/NewsPage";
import { AccountAuthPage } from "./pages/guest/AccountAuthPage";
import { ProfilePage } from "./pages/guest/ProfilePage";
import { AdminLoginPage } from "./pages/admin/AdminLoginPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";

export default function App() {
  const [page, setPage] = useState("home");
  const [toast, setToast] = useState("");
  const [isLoadingPublic, setIsLoadingPublic] = useState(true);
  const [categories, setCategories] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [news, setNews] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [selectedNews, setSelectedNews] = useState(null);
  const [detailTab, setDetailTab] = useState("info");
  const [detailImgIdx, setDetailImgIdx] = useState(0);

  // Search, Filter & Sort
  const [searchText, setSearchText] = useState("");
  const [activeCat, setActiveCat] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  const [viewMode, setViewMode] = useState("grid");
  const [newsCat, setNewsCat] = useState("Tất cả");
  const [newsSearch, setNewsSearch] = useState("");

  // Customer auth & favorites
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("cm_user_info");
    return raw ? JSON.parse(raw) : null;
  });
  const [favorites, setFavorites] = useState([]);
  const [guestFavs, setGuestFavs] = useState(() => {
    const raw = localStorage.getItem("cm_guest_favs");
    return raw ? JSON.parse(raw) : [];
  });

  // Auth & Review forms
  const [loginForm, setLoginForm] = useState({ email: "", mat_khau: "" });
  const [regForm, setRegForm] = useState({ ho_ten: "", email: "", mat_khau: "", xac_nhan: "" });
  const [adminLoginForm, setAdminLoginForm] = useState({ ten_dang_nhap: "", mat_khau: "" });
  const [reviewForm, setReviewForm] = useState({ so_sao: 5, noi_dung: "" });

  // Admin state
  const [adminUser, setAdminUser] = useState(() => {
    const raw = localStorage.getItem("cm_admin_info");
    return raw ? JSON.parse(raw) : null;
  });
  const [adminTab, setAdminTab] = useState("overview");
  const [adminData, setAdminData] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  async function loadPublic(attempt = 1) {
    if (attempt === 1) setIsLoadingPublic(true);
    try {
      const data = await fetchPublicData();
      setCategories(data.categories);
      setSpecialties(data.specialties);
      setNews(data.news);
      setIsLoadingPublic(false);
    } catch {
      if (attempt < 12) {
        setTimeout(() => loadPublic(attempt + 1), 3500);
      } else {
        setIsLoadingPublic(false);
        showToast("Không thể tải dữ liệu. Vui lòng thử lại.");
      }
    }
  }

  async function loadFavorites() {
    try {
      const res = await fetchFavoritesApi();
      setFavorites(res.data);
    } catch {}
  }

  async function loadAdminData() {
    const res = await fetchAdminOverviewApi();
    if (res.ok) {
      setAdminData(res.data);
    } else if (res.status === 401 || res.status === 403) {
      localStorage.removeItem("cm_admin_token");
      localStorage.removeItem("cm_admin_info");
      setAdminUser(null);
      if (page === "admin") setPage("adminLogin");
    }
  }

  useEffect(() => {
    loadPublic();
    if (getUserToken()) {
      loadFavorites();
      fetchProfileApi().then(({ ok, data }) => {
        if (ok && data?.user) {
          localStorage.setItem("cm_user_info", JSON.stringify(data.user));
          setUser(data.user);
        }
      }).catch(() => {});
    }
    if (getAdminToken()) loadAdminData();
  }, []);

  async function openDetail(id) {
    setSelectedId(id);
    setDetailTab("info");
    setDetailImgIdx(0);
    setPage("detail");
    const data = await fetchSpecialtyDetail(id);
    if (data) setDetail(data);
  }

  async function openNewsDetail(id) {
    const localMatch = news.find((n) => n.ma_tin_tuc === id);
    if (localMatch) setSelectedNews(localMatch);
    setPage("news");
    try {
      const fresh = await fetchNewsDetailApi(id);
      if (fresh) {
        setSelectedNews(fresh);
        setNews((prev) => prev.map((x) => (x.ma_tin_tuc === id ? fresh : x)));
      }
    } catch {}
  }

  function isFav(id) {
    return user ? favorites.some((f) => f.ma_dac_san === id) : guestFavs.includes(id);
  }

  async function toggleFavorite(id) {
    if (user) {
      if (isFav(id)) {
        await removeFavoriteApi(id);
        showToast("Đã bỏ khỏi danh sách yêu thích");
      } else {
        await addFavoriteApi(id);
        showToast("Đã lưu vào danh sách yêu thích");
      }
      loadFavorites();
    } else {
      const next = isFav(id) ? guestFavs.filter((x) => x !== id) : [...guestFavs, id];
      setGuestFavs(next);
      localStorage.setItem("cm_guest_favs", JSON.stringify(next));
      showToast(isFav(id) ? "Đã bỏ lưu" : "Đã lưu yêu thích trên thiết bị");
    }
  }

  async function clearAllFavorites() {
    if (user) {
      await Promise.all(favorites.map((f) => removeFavoriteApi(f.ma_dac_san)));
      loadFavorites();
    } else {
      setGuestFavs([]);
      localStorage.setItem("cm_guest_favs", "[]");
    }
    showToast("Đã xóa toàn bộ danh sách yêu thích");
  }

  async function handleUserLogin(e, setErr = null) {
    e.preventDefault();
    const { ok, data } = await userLoginApi(loginForm);
    if (!ok) {
      const msg = data.error || "Đăng nhập thất bại";
      if (setErr) setErr(msg);
      return showToast(msg);
    }
    localStorage.setItem("cm_user_token", data.token);
    localStorage.setItem("cm_user_info", JSON.stringify(data.user));
    setUser(data.user);
    showToast(`Xin chào ${data.user.ho_ten}!`);
    await loadFavorites();
    setPage("profile");
  }

  async function handleRegister(e, setErr = null) {
    e.preventDefault();
    if (regForm.mat_khau !== regForm.xac_nhan) {
      const msg = "Mật khẩu xác nhận không khớp";
      if (setErr) setErr(msg);
      return showToast(msg);
    }
    const { ok, data } = await userRegisterApi({ ho_ten: regForm.ho_ten, email: regForm.email, mat_khau: regForm.mat_khau });
    if (!ok) {
      const msg = data.error || "Đăng ký thất bại";
      if (setErr) setErr(msg);
      return showToast(msg);
    }
    localStorage.setItem("cm_user_token", data.token);
    localStorage.setItem("cm_user_info", JSON.stringify(data.user));
    setUser(data.user);
    showToast("Đăng ký thành công!");
    await loadFavorites();
    setPage("profile");
  }

  async function handleGoogleCredential(credential) {
    const { ok, data } = await googleLoginApi(credential);
    if (!ok) return showToast(data.error || "Đăng nhập Google thất bại");
    localStorage.setItem("cm_user_token", data.token);
    localStorage.setItem("cm_user_info", JSON.stringify(data.user));
    setUser(data.user);
    showToast(`Xin chào ${data.user.ho_ten}!`);
    await loadFavorites();
    setPage("profile");
  }

  async function handleUpdateProfile(payload) {
    const { ok, data } = await updateProfileApi(payload);
    if (!ok) return data.error || "Cập nhật hồ sơ thất bại";
    localStorage.setItem("cm_user_info", JSON.stringify(data.user));
    setUser(data.user);
    showToast(data.message || "Đã cập nhật hồ sơ!");
    return "";
  }

  async function handleChangePassword(payload) {
    const { ok, data } = await changePasswordApi({
      mat_khau_cu: payload.mat_khau_cu,
      mat_khau_moi: payload.mat_khau_moi,
    });
    if (!ok) return data.error || "Đổi mật khẩu thất bại";
    showToast(data.message || "Đổi mật khẩu thành công!");
    return "";
  }

  function handleUserLogout() {
    localStorage.removeItem("cm_user_token");
    localStorage.removeItem("cm_user_info");
    setUser(null);
    setFavorites([]);
    showToast("Đã đăng xuất tài khoản");
    setPage("home");
  }

  async function handleAdminLogin(e) {
    e.preventDefault();
    const { ok, data } = await adminLoginApi(adminLoginForm);
    if (!ok) return showToast(data.error || "Đăng nhập quản trị thất bại");
    localStorage.setItem("cm_admin_token", data.token);
    localStorage.setItem("cm_admin_info", JSON.stringify(data.admin));
    setAdminUser(data.admin);
    await loadAdminData();
    setPage("admin");
    showToast("Đăng nhập quản trị thành công!");
  }

  function handleAdminLogout() {
    localStorage.removeItem("cm_admin_token");
    localStorage.removeItem("cm_admin_info");
    setAdminUser(null);
    setAdminData(null);
    setPage("home");
    showToast("Đã đăng xuất quản trị");
  }

  async function submitReview(e) {
    e.preventDefault();
    if (!user) {
      showToast("Vui lòng đăng nhập để gửi đánh giá");
      setPage("login");
      return;
    }
    const res = await submitReviewApi({ ma_dac_san: selectedId, so_sao: reviewForm.so_sao, noi_dung: reviewForm.noi_dung });
    if (res.ok) {
      setReviewForm({ so_sao: 5, noi_dung: "" });
      showToast("Cảm ơn bạn đã đánh giá!");
      openDetail(selectedId);
    }
  }

  async function adminPost(path, body, msg) {
    const { ok, data } = await adminRequestApi("POST", path, body);
    if (ok) { showToast(msg); await loadAdminData(); await loadPublic(); return true; }
    showToast(data.error || "Thao tác thất bại");
    return false;
  }

  async function adminPut(path, id, body, msg) {
    const { ok, data } = await adminRequestApi("PUT", `${path}/${id}`, body);
    if (ok) { showToast(msg); await loadAdminData(); await loadPublic(); return true; }
    showToast(data.error || "Cập nhật thất bại");
    return false;
  }

  async function adminDelete(path, id, msg) {
    const { ok, data } = await adminRequestApi("DELETE", `${path}/${id}`);
    if (ok) { showToast(msg); await loadAdminData(); await loadPublic(); }
    else showToast(data.error || "Không thể xóa");
  }

  const filteredSpecs = specialties
    .filter((s) => {
      const matchCat = activeCat === "all" || String(s.ma_danh_muc) === String(activeCat);
      const kw = searchText.trim().toLowerCase();
      const matchKw = !kw || s.ten_dac_san.toLowerCase().includes(kw) || (s.mo_ta || "").toLowerCase().includes(kw);
      return matchCat && matchKw;
    })
    .sort((a, b) => {
      if (sortBy === "priceAsc") return parsePriceNum(a.gia_tham_khao) - parsePriceNum(b.gia_tham_khao);
      if (sortBy === "priceDesc") return parsePriceNum(b.gia_tham_khao) - parsePriceNum(a.gia_tham_khao);
      if (sortBy === "rating") return (b.so_sao_tb || 4.8) - (a.so_sao_tb || 4.8);
      return 0;
    });

  const savedList = user ? favorites : specialties.filter((s) => guestFavs.includes(s.ma_dac_san));

  const filteredNews = news.filter((n) => {
    const catMatch = newsCat === "Tất cả" || (n.danh_muc_tin || "").toLowerCase() === newsCat.toLowerCase();
    const kw = newsSearch.trim().toLowerCase();
    const kwMatch = !kw || n.tieu_de.toLowerCase().includes(kw) || (n.noi_dung || "").toLowerCase().includes(kw);
    return catMatch && kwMatch;
  });

  if (page === "admin" && adminUser) {
    return (
      <AdminDashboardPage
        toast={toast}
        showToast={showToast}
        adminData={adminData}
        categories={categories}
        specialties={specialties}
        news={news}
        adminTab={adminTab}
        setAdminTab={setAdminTab}
        loadAdminData={loadAdminData}
        loadPublic={loadPublic}
        adminPost={adminPost}
        adminPut={adminPut}
        adminDelete={adminDelete}
        handleAdminLogout={handleAdminLogout}
        setPage={setPage}
      />
    );
  }

  return (
    <div className="app-shell">
      {isLoadingPublic && (
        <div className="loading-overlay" role="status" aria-live="polite">
          <div className="loading-card">
            <div className="loading-spinner" />
            <div className="loading-title">Đang tải dữ liệu đặc sản...</div>
            <div className="loading-sub">Vui lòng chờ trong giây lát</div>
          </div>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}

      {page === "home" && (
        <HomePage
          user={user}
          searchText={searchText}
          setSearchText={setSearchText}
          categories={categories}
          specialties={specialties}
          news={news}
          isFav={isFav}
          toggleFavorite={toggleFavorite}
          openDetail={openDetail}
          openNewsDetail={openNewsDetail}
          setActiveCat={setActiveCat}
          setPage={setPage}
        />
      )}

      {page === "explore" && (
        <SpecialtyListPage
          searchText={searchText}
          setSearchText={setSearchText}
          categories={categories}
          activeCat={activeCat}
          setActiveCat={setActiveCat}
          sortBy={sortBy}
          setSortBy={setSortBy}
          viewMode={viewMode}
          setViewMode={setViewMode}
          filteredSpecs={filteredSpecs}
          isFav={isFav}
          toggleFavorite={toggleFavorite}
          openDetail={openDetail}
          setPage={setPage}
        />
      )}

      {page === "detail" && (
        <SpecialtyDetailPage
          detail={detail}
          detailTab={detailTab}
          setDetailTab={setDetailTab}
          detailImgIdx={detailImgIdx}
          setDetailImgIdx={setDetailImgIdx}
          isFav={isFav}
          toggleFavorite={toggleFavorite}
          reviewForm={reviewForm}
          setReviewForm={setReviewForm}
          submitReview={submitReview}
          setPage={setPage}
          showToast={showToast}
        />
      )}

      {page === "news" && (
        <NewsPage
          newsSearch={newsSearch}
          setNewsSearch={setNewsSearch}
          newsCat={newsCat}
          setNewsCat={setNewsCat}
          filteredNews={filteredNews}
          allNews={news}
          selectedArticle={selectedNews}
          setSelectedArticle={setSelectedNews}
          openNewsDetail={openNewsDetail}
          specialties={specialties}
          openDetail={openDetail}
          setPage={setPage}
          showToast={showToast}
        />
      )}

      {page === "fav" && (
        <FavoritesPage
          user={user}
          savedList={savedList}
          handleUserLogout={handleUserLogout}
          toggleFavorite={toggleFavorite}
          clearAllFavorites={clearAllFavorites}
          openDetail={openDetail}
          setPage={setPage}
        />
      )}

      {(page === "login" || page === "register" || page === "forgot") && (
        <AccountAuthPage
          mode={page}
          loginForm={loginForm}
          setLoginForm={setLoginForm}
          regForm={regForm}
          setRegForm={setRegForm}
          handleUserLogin={handleUserLogin}
          handleRegister={handleRegister}
          handleGoogleCredential={handleGoogleCredential}
          setPage={setPage}
          showToast={showToast}
        />
      )}

      {page === "profile" && (
        user ? (
          <ProfilePage
            user={user}
            onUpdateProfile={handleUpdateProfile}
            onChangePassword={handleChangePassword}
            handleUserLogout={handleUserLogout}
            setPage={setPage}
          />
        ) : (
          <AccountAuthPage
            mode="login"
            loginForm={loginForm}
            setLoginForm={setLoginForm}
            regForm={regForm}
            setRegForm={setRegForm}
            handleUserLogin={handleUserLogin}
            handleRegister={handleRegister}
            handleGoogleCredential={handleGoogleCredential}
            setPage={setPage}
            showToast={showToast}
          />
        )
      )}

      {page === "adminLogin" && (
        <AdminLoginPage
          adminLoginForm={adminLoginForm}
          setAdminLoginForm={setAdminLoginForm}
          handleAdminLogin={handleAdminLogin}
          setPage={setPage}
        />
      )}

      {page !== "adminLogin" && <BottomNav page={page} user={user} setPage={setPage} />}
    </div>
  );
}
