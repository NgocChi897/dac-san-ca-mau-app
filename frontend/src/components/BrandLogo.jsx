export function BrandLogo({ size = 50, center = false }) {
  return (
    <img
      src="/images/logo_camau.png"
      alt="Đặc sản Cà Mau - Hương vị Đất Mũi"
      style={{
        height: size,
        width: "auto",
        objectFit: "contain",
        display: "block",
        margin: center ? "0 auto" : undefined,
        filter: "drop-shadow(0 1px 4px rgba(255, 255, 255, 0.9))",
      }}
    />
  );
}
