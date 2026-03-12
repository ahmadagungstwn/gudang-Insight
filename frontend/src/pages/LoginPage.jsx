import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { PageState } from "../components/PageState";
import { ThemeToggle } from "../components/ThemeToggle";
import { useApiData } from "../hooks/useApiData";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, isLoading } = useAuth();
  const { data, isLoading: isPageLoading, error } = useApiData("/api/public/login");
  const [email, setEmail] = useState("ayu.rahma@company.id");
  const [password, setPassword] = useState("Gudang123!");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate(location.state?.from || "/dashboard", { replace: true });
    }
  }, [isAuthenticated, isLoading, location.state, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError("");

    try {
      await login({ email, password });
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (requestError) {
      setFormError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="login-shell">
      <PageState isLoading={isPageLoading} error={error} loadingText="Menyiapkan halaman login...">
        <section className="login-showcase">
          <div className="brand-row login-brand">
            <div className="brand-mark">GI</div>
            <div>
              <div className="brand-title">Gudang Insight</div>
              <div className="brand-subtitle">Sistem inventaris operasional</div>
            </div>
          </div>

          <div className="login-copy">
            <div className="eyebrow">Masuk ke Workspace</div>
            <h1>Pantau stok, batch, dan transaksi tanpa kehilangan konteks.</h1>
            <p>
              Login untuk mengakses dashboard inventaris, memproses stok masuk
              dan keluar, serta mengaudit batch aktif secara real-time.
            </p>
          </div>

          <div className="login-metrics">
            {data?.metrics.map((item) => (
              <MetricCard key={item.label} {...item} />
            ))}
          </div>

          <PanelCard title="Apa yang bisa Anda lakukan">
            <div className="login-feature-grid">
              {data?.features.map((item) => (
                <FeatureCard key={item.title} {...item} />
              ))}
            </div>
          </PanelCard>
        </section>

        <section className="login-form-wrap">
          <form className="login-form-card" onSubmit={handleSubmit}>
            <div className="login-theme-row">
              <ThemeToggle />
            </div>
            <div className="login-form-copy">
              <h2>Masuk</h2>
              <p>Gunakan akun internal untuk melanjutkan ke workspace inventaris.</p>
            </div>

            <label className="field-block">
              <span>Email</span>
              <input
                className="input-control"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>

            <label className="field-block">
              <span>Password</span>
              <input
                className="input-control"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>

            <div className="login-meta">
              <span className="remember">
                <span className="remember-box" />
                Ingat perangkat ini
              </span>
              <span>Demo Better Auth aktif</span>
            </div>

            {formError ? <div className="form-message is-error">{formError}</div> : null}

            <button type="submit" className="login-primary" disabled={isSubmitting}>
              {isSubmitting ? "Memproses..." : "Masuk ke Dashboard"}
            </button>
            <button
              type="button"
              className="login-secondary"
              onClick={() => {
                setEmail(data?.demoCredentials.email || "ayu.rahma@company.id");
                setPassword(data?.demoCredentials.password || "Gudang123!");
              }}
            >
              Isi kredensial demo
            </button>

            <div className="login-footnote">
              Akses hanya untuk pengguna internal. Semua aktivitas masuk,
              perubahan stok, dan approval transaksi akan dicatat untuk audit.
            </div>
          </form>
        </section>
      </PageState>
    </div>
  );
}

function MetricCard({ label, value, caption, danger = false }) {
  return (
    <article className={`login-metric${danger ? " is-danger" : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{caption}</small>
    </article>
  );
}

function PanelCard({ title, children }) {
  return (
    <div className="login-panel-card">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function FeatureCard({ title, description }) {
  return (
    <div className="login-feature-card">
      <strong>{title}</strong>
      <span>{description}</span>
    </div>
  );
}
