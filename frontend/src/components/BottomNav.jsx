import { Icon } from "./Icons";

export function BottomNav({ page, user, setPage }) {
  return (
    <nav className="bottom-bar">
      <button className={`tab-item ${page === "home" ? "active" : ""}`} onClick={() => setPage("home")}>
        <Icon name="home" size={19} />
        <span>Trang chủ</span>
      </button>
      <button className={`tab-item ${page === "explore" || page === "detail" ? "active" : ""}`} onClick={() => setPage("explore")}>
        <Icon name="compass" size={19} />
        <span>Khám phá</span>
      </button>
      <button className={`tab-item ${page === "fav" ? "active" : ""}`} onClick={() => setPage("fav")}>
        <Icon name="heart" size={19} filled={page === "fav"} />
        <span>Yêu thích</span>
      </button>
      <button className={`tab-item ${page === "news" ? "active" : ""}`} onClick={() => setPage("news")}>
        <Icon name="news" size={19} />
        <span>Tin tức</span>
      </button>
      <button className={`tab-item ${page === "login" || page === "register" ? "active" : ""}`} onClick={() => setPage(user ? "fav" : "login")}>
        <Icon name="user" size={19} />
        <span>Tài khoản</span>
      </button>
    </nav>
  );
}
