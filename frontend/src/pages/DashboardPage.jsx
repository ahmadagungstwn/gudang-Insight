import { useDeferredValue, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { Panel } from "../components/Panel";
import { PageHeader } from "../components/PageHeader";
import { PageState } from "../components/PageState";
import { StatCard } from "../components/StatCard";
import { StockTrendChart } from "../components/StockTrendChart";
import { TablePagination } from "../components/TablePagination";
import { useApiData } from "../hooks/useApiData";
import { useTablePagination } from "../hooks/useTablePagination";

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const { data, isLoading, error } = useApiData("/api/dashboard");

  const lowStockRows =
    data?.lowStockRows.filter((row) => {
      if (!deferredSearch) {
        return true;
      }

      const keyword = deferredSearch.toLowerCase();
      return `${row.name} ${row.meta}`.toLowerCase().includes(keyword);
    }) || [];

  const latestTransactions =
    data?.latestTransactions.filter((row) => {
      if (!deferredSearch) {
        return true;
      }

      const keyword = deferredSearch.toLowerCase();
      return `${row.type} ${row.product} ${row.user}`
        .toLowerCase()
        .includes(keyword);
    }) || [];

  const transactionsTable = useTablePagination(latestTransactions, 5);

  return (
    <>
      <PageHeader
        eyebrow="Kontrol Operasional"
        title="Dashboard Inventaris"
        description="Monitor kesehatan stok, batch aktif, dan pergerakan barang."
        searchPlaceholder="Cari produk, batch, atau SKU"
        searchValue={search}
        onSearchChange={setSearch}
        actions={
          <>
            <div className="profile-chip">
              <div className="avatar">{getInitials(user?.name)}</div>
              <div>
                <strong>{user?.name || "Pengguna"}</strong>
                <span>{user?.role || "Operator"}</span>
              </div>
            </div>
          </>
        }
      />

      <PageState
        isLoading={isLoading}
        error={error}
        loadingText="Memuat dashboard..."
      >
        <>
          <section className="stats-grid">
            {data?.statusCards.map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </section>

          <section className="content-grid split-grid">
            <Panel
              title="Peringatan Stok Minimum"
              subtitle="Produk di bawah ambang minimum."
              extra={`${lowStockRows.length} item`}
            >
              <div className="alert-list">
                {lowStockRows.map((row) => (
                  <div key={row.name} className={`alert-row tone-${row.tone}`}>
                    <div>
                      <strong>{row.name}</strong>
                      <span>{row.meta}</span>
                    </div>
                    <span>{row.quantity}</span>
                    <span>{row.status}</span>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Aksi Cepat" subtitle="Pintasan operasional utama.">
              <div className="quick-actions">
                {data?.quickActions.map((action) => (
                  <button
                    key={action.title}
                    type="button"
                    className={`action-card${action.tone === "primary" ? " is-primary" : ""}`}
                    onClick={() =>
                      navigate(
                        action.title === "Barang Masuk"
                          ? "/stock-in"
                          : "/stock-out",
                      )
                    }
                  >
                    <strong>{action.title}</strong>
                    <span>{action.description}</span>
                  </button>
                ))}
              </div>
              <div className="panel-footnote">{data?.quickStats}</div>
            </Panel>
          </section>

          {data?.stockTrend ? (
            <section className="content-grid split-grid">
              <StockTrendChart stockTrend={data.stockTrend} />

              <Panel
                title="Batch Mendekati Expired"
                subtitle="Prioritaskan distribusi atau audit."
              >
                <div className="batch-list">
                  {data.expiringBatches.map((batch) => (
                    <div
                      key={batch.batch}
                      className={`batch-row tone-${batch.tone}`}
                    >
                      <div>
                        <strong>{batch.name}</strong>
                        <span>{batch.batch}</span>
                      </div>
                      <span>{batch.days}</span>
                    </div>
                  ))}
                </div>
              </Panel>
            </section>
          ) : null}

          <Panel
            title="Transaksi Terbaru"
            subtitle="Aktivitas terbaru per batch."
            extra={`${latestTransactions.length} transaksi terakhir`}
          >
            <div className="table">
              <div className="table-head dashboard-transactions">
                <span>Jenis</span>
                <span>Produk / Batch</span>
                <span>Qty</span>
                <span>Waktu</span>
                <span>User</span>
              </div>
              {transactionsTable.paginatedRows.map((row) => (
                <div
                  key={`${row.type}-${row.product}-${row.time}`}
                  className="table-row dashboard-transactions"
                >
                  <span className={`text-${row.tone}`}>{row.type}</span>
                  <span>{row.product}</span>
                  <span className={`text-${row.tone}`}>{row.quantity}</span>
                  <span>{row.time}</span>
                  <span>{row.user}</span>
                </div>
              ))}
            </div>
            <TablePagination {...transactionsTable} />
          </Panel>
        </>
      </PageState>
    </>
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
