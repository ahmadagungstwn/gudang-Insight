import { useDeferredValue, useState } from "react";
import { DataTable } from "../components/DataTable";
import { PageHeader } from "../components/PageHeader";
import { PageState } from "../components/PageState";
import { Panel } from "../components/Panel";
import { StatCard } from "../components/StatCard";
import { TablePagination } from "../components/TablePagination";
import { useApiData } from "../hooks/useApiData";
import { useTablePagination } from "../hooks/useTablePagination";

export function TransactionsPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("Semua Tipe");
  const deferredSearch = useDeferredValue(search);
  const { data, isLoading, error, refresh } = useApiData("/api/transactions");

  const ledger =
    data?.ledger.filter((row) => {
      const keyword = deferredSearch.trim().toLowerCase();
      const matchesSearch = keyword
        ? `${row.type} ${row.product} ${row.user} ${row.note}`
            .toLowerCase()
            .includes(keyword)
        : true;

      if (!matchesSearch) {
        return false;
      }

      if (typeFilter === "Semua Tipe") {
        return true;
      }

      if (typeFilter === "Barang Masuk") {
        return row.type === "Barang Masuk";
      }

      if (typeFilter === "Barang Keluar") {
        return row.type === "Barang Keluar";
      }

      return row.type === "Review";
    }) || [];

  const transactionTable = useTablePagination(ledger, 5);

  return (
    <>
      <PageHeader
        title="Transaksi"
        description="Ledger mutasi stok masuk, keluar, dan transaksi yang perlu ditinjau."
        searchPlaceholder="Cari batch, produk, atau user"
        searchValue={search}
        onSearchChange={setSearch}
        actions={
          <button type="button" className="ghost-button" onClick={refresh}>
            Muat ulang
          </button>
        }
      />

      <PageState
        isLoading={isLoading}
        error={error}
        onRetry={refresh}
        loadingText="Memuat ledger transaksi..."
      >
        <>
          <section className="stats-grid">
            {data?.metrics.map((item) => (
              <StatCard key={item.title} {...item} />
            ))}
          </section>

          <div className="filter-bar">
            <div className="pill-group">
              {["Semua Tipe", "Barang Masuk", "Barang Keluar", "Perlu Review"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`pill${typeFilter === filter ? " is-active is-info" : ""}`}
                  onClick={() => setTypeFilter(filter)}
                  aria-pressed={typeFilter === filter}
                >
                  {filter}
                </button>
              ))}
            </div>
            <span>Ledger aktif: {ledger.length} entri</span>
          </div>

          <section className="content-grid products-grid">
            <Panel title="Ledger Transaksi" extra={`Menampilkan ${ledger.length} entri`}>
              <DataTable
                columns={[
                  { key: "type", label: "Tipe", render: (row) => <span className={`status-text text-${row.tone}`}>{row.type}</span> },
                  { key: "product", label: "Produk / Batch", render: (row) => <strong>{row.product}</strong> },
                  { key: "quantity", label: "Jumlah", align: "right", render: (row) => <strong className={`text-${row.tone}`}>{row.quantity}</strong> },
                  { key: "user", label: "Pengguna" },
                  { key: "time", label: "Waktu" },
                  { key: "note", label: "Catatan" },
                ]}
                rows={transactionTable.paginatedRows}
                getRowKey={(row) => `${row.type}-${row.product}-${row.time}`}
                emptyTitle="Transaksi tidak ditemukan"
                emptyDescription="Ubah pencarian atau filter tipe transaksi."
              />
              <TablePagination {...transactionTable} />
            </Panel>

            <div className="stack-column">
              <Panel title="Komposisi Tipe">
                {data?.composition.map((item) => (
                  <ProgressRow key={item.label} {...item} />
                ))}
              </Panel>

              <Panel title="Perlu Review">
                <div className="note-list">
                  {data?.anomalies.length ? data.anomalies.map((item, index) => (
                    <div
                      key={item}
                      className={`note-card${index === 0 ? " tone-danger" : " tone-warning"}`}
                    >
                      {item}
                    </div>
                  )) : (
                    <div className="empty-state is-compact"><strong>Tidak ada transaksi untuk ditinjau</strong><span>Transaksi bertipe review akan muncul di sini.</span></div>
                  )}
                </div>
              </Panel>
            </div>
          </section>
        </>
      </PageState>
    </>
  );
}

function ProgressRow({ label, value, width, tone }) {
  return (
    <div className={`measure-row text-${tone || "muted"}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
