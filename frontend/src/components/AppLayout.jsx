import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { navItems } from "../data";
import { ThemeToggle } from "./ThemeToggle";

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const appBarRef = useRef(null);
  const menuButtonRef = useRef(null);
  const sidebarRef = useRef(null);
  const mainRef = useRef(null);

  const groupedItems = useMemo(() => {
    return navItems.reduce((groups, item) => {
      const existing = groups.find((group) => group.label === item.group);
      if (existing) {
        existing.items.push(item);
      } else {
        groups.push({ label: item.group, items: [item] });
      }
      return groups;
    }, []);
  }, []);

  useEffect(() => {
    setIsNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isNavOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    const appBar = appBarRef.current;
    const main = mainRef.current;
    document.body.style.overflow = "hidden";
    appBar?.setAttribute("inert", "");
    main?.setAttribute("inert", "");

    const focusFrame = window.requestAnimationFrame(() => {
      sidebarRef.current
        ?.querySelector('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ?.focus();
    });

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsNavOpen(false);
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusable = sidebarRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      if (!focusable?.length) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      appBar?.removeAttribute("inert");
      main?.removeAttribute("inert");
      document.removeEventListener("keydown", handleKeyDown);
      const restoreTarget = previousFocus?.isConnected
        ? previousFocus
        : menuButtonRef.current;
      restoreTarget?.focus?.();
    };
  }, [isNavOpen]);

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
      <header ref={appBarRef} className="mobile-app-bar">
        <Brand compact />
        <button
          ref={menuButtonRef}
          type="button"
          className="menu-button"
          aria-label={isNavOpen ? "Tutup navigasi" : "Buka navigasi"}
          aria-controls="primary-sidebar"
          aria-expanded={isNavOpen}
          onClick={() => setIsNavOpen((current) => !current)}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      </header>

      {isNavOpen ? (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Tutup navigasi"
          onClick={() => setIsNavOpen(false)}
        />
      ) : null}

      <aside
        ref={sidebarRef}
        id="primary-sidebar"
        className={`sidebar${isNavOpen ? " is-open" : ""}`}
        aria-label="Navigasi utama"
      >
        <Brand />

        <nav className="nav-list" aria-label="Menu aplikasi">
          {groupedItems.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-group-label">{group.label}</div>
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `nav-item${isActive ? " is-active" : ""}`
                  }
                >
                  <span className="nav-label">{item.label}</span>
                  <span className="nav-caption">{item.caption}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-card">
            <div className="avatar" aria-hidden="true">
              {getInitials(user?.name)}
            </div>
            <div className="sidebar-user-meta">
              <strong>{user?.name || "Pengguna"}</strong>
              <span>{user?.role || "Operator"}</span>
            </div>
          </div>
          <ThemeToggle />
          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Sedang keluar..." : "Keluar dari akun"}
          </button>
        </div>
      </aside>

      <main ref={mainRef} className="main-shell" id="main-content">
        <div key={location.pathname} className="page-transition">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function Brand({ compact = false }) {
  return (
    <div className={`brand-row${compact ? " is-compact" : ""}`}>
      <div className="brand-mark" aria-hidden="true">
        GI
      </div>
      <div className="brand-text">
        <div className="brand-title">Gudang Insight</div>
        <div className="brand-subtitle">Inventaris operasional</div>
      </div>
    </div>
  );
}

function getInitials(name) {
  if (!name) {
    return "GI";
  }

  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
