import { useDeferredValue, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DataTable } from "../components/DataTable";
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
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const { data, isLoading, error, refresh } = useApiData("/api/dashboard");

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
        title="Dashboard Inventaris"
        description="Risiko stok, batch kritis, dan aktivitas terbaru hari ini."
        searchPlaceholder="Cari produk, batch, atau SKU"
        searchValue={search}
        onSearchChange={setSearch}
      />

      <PageState
        isLoading={isLoading}
        error={error}
        onRetry={refresh}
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
                {lowStockRows.length ? (
                  lowStockRows.map((row) => (
                    <div key={row.name} className={`alert-row tone-${row.tone}`}>
                      <div>
                        <strong>{row.name}</strong>
                        <span>{row.meta}</span>
                      </div>
                      <span className="alert-quantity">{row.quantity}</span>
                      <span className="status-text">{row.status}</span>
                    </div>
                  ))
                ) : (
                  <div className="empty-state is-compact">
                    <strong>Tidak ada stok minimum yang cocok</strong>
                    <span>Ubah kata pencarian untuk melihat produk lain.</span>
                  </div>
                )}
              </div>
            </Panel>

            <Panel title="Aksi Cepat" subtitle="Pintasan operasional utama.">
              <div className="quick-actions">
                {data?.quickActions.map((action) => (
                  <button
                    key={action.title}
                    type="button"
                    className={`quick-action${action.tone === "primary" ? " is-primary" : ""}`}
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
                  {data.expiringBatches.length ? (
                    data.expiringBatches.map((batch) => (
                      <div
                        key={batch.batch}
                        className={`batch-row tone-${batch.tone}`}
                      >
                        <div>
                          <strong>{batch.name}</strong>
                          <span>{batch.batch}</span>
                        </div>
                        <span className="status-text">{batch.days}</span>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state is-compact">
                      <strong>Tidak ada batch mendekati expiry</strong>
                      <span>Batch kritis akan muncul di sini.</span>
                    </div>
                  )}
                </div>
              </Panel>
            </section>
          ) : null}

          <Panel
            title="Transaksi Terbaru"
            subtitle="Aktivitas terbaru per batch."
            extra={`${latestTransactions.length} transaksi terakhir`}
          >
            <DataTable
              columns={[
                {
                  key: "type",
                  label: "Jenis",
                  render: (row) => <span className={`status-text text-${row.tone}`}>{row.type}</span>,
                },
                { key: "product", label: "Produk / Batch" },
                {
                  key: "quantity",
                  label: "Jumlah",
                  align: "right",
                  render: (row) => <strong className={`text-${row.tone}`}>{row.quantity}</strong>,
                },
                { key: "time", label: "Waktu" },
                { key: "user", label: "Pengguna" },
              ]}
              rows={transactionsTable.paginatedRows}
              getRowKey={(row) => `${row.type}-${row.product}-${row.time}`}
              emptyTitle="Belum ada transaksi yang cocok"
              emptyDescription="Ubah pencarian atau catat mutasi stok baru."
            />
            <TablePagination {...transactionsTable} />
          </Panel>
        </>
      </PageState>
    </>
  );
}
