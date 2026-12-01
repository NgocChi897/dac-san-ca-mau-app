import { Icon } from "./Icons";

export function UserAvatar({ user, size = 17, circleSize = null }) {
  if (user && user.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.ho_ten || "Avatar"}
        style={{
          width: circleSize || size + 12,
          height: circleSize || size + 12,
          borderRadius: "50%",
          objectFit: "cover",
          display: "block",
          border: "1.5px solid #fff",
        }}
      />
    );
  }
  if (user && user.ho_ten) {
    const initial = user.ho_ten.trim().charAt(0).toUpperCase();
    return (
      <span
        style={{
          width: circleSize || size + 10,
          height: circleSize || size + 10,
          borderRadius: "50%",
          background: "var(--green-dark)",
          color: "#fff",
          fontSize: Math.max(11, Math.round((circleSize || size + 10) * 0.48)),
          fontWeight: 800,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {initial}
      </span>
    );
  }
  return <Icon name="user" size={size} />;
}
