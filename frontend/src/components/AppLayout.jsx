import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { ThemeToggle } from "./ThemeToggle";
import { navItems } from "../data";

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-row">
            <div className="brand-mark">GI</div>
            <div>
              <div className="brand-title">Gudang Insight</div>
              <div className="brand-subtitle">Sistem inventaris operasional</div>
            </div>
          </div>
          <div className="brand-copy">
            Pantau kesehatan stok, batch aktif, dan transaksi harian dalam satu
            workspace.
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `nav-item${isActive ? " is-active" : ""}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <ThemeToggle />
          <div className="sidebar-footer-label">Status Sistem</div>
          <div className="status-row">
            <span className="status-dot" />
            <span>Sinkronisasi stok berjalan normal</span>
          </div>
          <p className="sidebar-footer-copy">
            Pembaruan terakhir dari modul transaksi tersinkron ke workspace aktif.
          </p>
          <button
            type="button"
            className="logout-link"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </aside>

      <main className="main-shell">
        <div className="ambient-glow" />
        <div key={location.pathname} className="page-transition">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
