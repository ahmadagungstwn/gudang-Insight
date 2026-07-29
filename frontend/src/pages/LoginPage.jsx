import { useEffect, useId, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { PageState } from "../components/PageState";
import { ThemeToggle } from "../components/ThemeToggle";
import { useApiData } from "../hooks/useApiData";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const errorId = useId();
  const { login, isAuthenticated, isLoading } = useAuth();
  const {
    data,
    isLoading: isPageLoading,
    error,
    refresh,
  } = useApiData("/api/public/login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const setupRequired = Boolean(data?.setupRequired);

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
      const message = requestError.message.toLowerCase();
      setFormError(
        message.includes("invalid email") || message.includes("invalid password")
          ? "Email atau password tidak cocok. Periksa kembali lalu coba lagi."
          : requestError.message,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-shell">
      <PageState
        isLoading={isPageLoading}
        error={error}
        onRetry={refresh}
        loadingText="Menyiapkan halaman login..."
      >
        <section className="login-context" aria-labelledby="login-product-title">
          <div className="login-brand-row">
            <div className="brand-mark" aria-hidden="true">GI</div>
            <div>
              <strong id="login-product-title" className="brand-title">Gudang Insight</strong>
              <span className="brand-subtitle">Inventaris operasional</span>
            </div>
          </div>

          <div className="login-copy">
            <h1>Kendali stok untuk tim gudang.</h1>
            <p>
              Pantau risiko, catat mutasi per batch, dan telusuri transaksi dari
              satu workspace internal.
            </p>
          </div>

          <dl className="login-capabilities">
            <div>
              <dt>Stok dan batch</dt>
              <dd>Prioritaskan stok minimum, QC, dan expiry.</dd>
            </div>
            <div>
              <dt>Operasi harian</dt>
              <dd>Catat barang masuk dan keluar dengan konteks pengguna.</dd>
            </div>
            <div>
              <dt>Jejak audit</dt>
              <dd>Telusuri ledger transaksi dan aktivitas terbaru.</dd>
            </div>
          </dl>
        </section>

        <section className="login-form-wrap" aria-labelledby="login-heading">
          <div className="login-form-toolbar">
            <ThemeToggle compact />
          </div>
          <form className="login-form-card" onSubmit={handleSubmit}>
            <div className="login-form-copy">
              <h2 id="login-heading">Masuk ke workspace</h2>
              <p>Gunakan akun internal Gudang Insight.</p>
            </div>

            {setupRequired ? (
              <div className="form-message is-error" role="status">
                <strong>Admin awal belum dibuat.</strong>
                <span>
                  Konfigurasikan admin melalui environment backend, lalu jalankan
                  bootstrap admin sebelum login.
                </span>
              </div>
            ) : null}

            <label className="field-block">
              <span className="field-label">Email</span>
              <input
                className="input-control"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
                aria-invalid={Boolean(formError)}
                aria-describedby={formError ? errorId : undefined}
              />
            </label>

            <label className="field-block">
              <span className="field-label">Password</span>
              <input
                className="input-control"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                aria-invalid={Boolean(formError)}
                aria-describedby={formError ? errorId : undefined}
              />
            </label>

            {formError ? (
              <div id={errorId} className="form-message is-error" role="alert">
                <strong>Login gagal.</strong>
                <span>{formError}</span>
              </div>
            ) : null}

            <button
              type="submit"
              className="primary-button login-primary"
              disabled={isSubmitting || setupRequired}
            >
              {isSubmitting ? "Memeriksa akun..." : "Masuk"}
            </button>

            <p className="login-footnote">
              Akses dibatasi untuk pengguna internal. Mutasi stok tersimpan pada
              ledger transaksi.
            </p>
          </form>
        </section>
      </PageState>
    </main>
  );
}
