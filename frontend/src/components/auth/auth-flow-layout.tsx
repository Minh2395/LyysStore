import Link from "next/link";

interface AuthFlowLayoutProps {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  visualImageUrl?: string;
}

export function AuthVisualSlot({ imageUrl }: { imageUrl?: string }) {
  return (
    <aside
      className={`auth-flow-visual${imageUrl ? " auth-flow-visual--with-image" : ""}`}
      aria-label="Khu vực hình ảnh Lyys Store"
    >
      {imageUrl && (
        <>
          <div
            className="auth-flow-visual-image"
            role="img"
            aria-label="Hình ảnh thương hiệu Lyys Store"
            style={{ backgroundImage: `url("${imageUrl}")` }}
          />
          <span className="auth-flow-visual-shade" aria-hidden="true" />
        </>
      )}
      <div className="auth-flow-visual-art" aria-hidden="true">
        <span className="auth-flow-sun" />
        <span className="auth-flow-frame auth-flow-frame-left" />
        <span className="auth-flow-frame auth-flow-frame-right" />
      </div>
      <div className="auth-flow-visual-copy">
        <span className="auth-flow-brand">LYYS STORE</span>
        <p>Phong cách bắt đầu từ ánh nhìn của riêng bạn.</p>
        <span className="auth-flow-image-label">
          Vị trí hình ảnh thương hiệu
        </span>
      </div>
    </aside>
  );
}

export default function AuthFlowLayout({
  eyebrow,
  title,
  description,
  children,
  visualImageUrl,
}: AuthFlowLayoutProps) {
  return (
    <main className="auth-flow-page">
      <AuthVisualSlot imageUrl={visualImageUrl} />
      <section className="auth-flow-card">
        <Link href="/home" className="auth-flow-back">
          ← Trở về Lyys Store
        </Link>
        <header className="auth-flow-heading">
          <span>{eyebrow}</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        {children}
      </section>
    </main>
  );
}
