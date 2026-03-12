import { useDeferredValue, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { PageState } from "../components/PageState";
import { Panel } from "../components/Panel";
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
        eyebrow="Audit Stok"
        title="Transaksi"
        description="Lihat seluruh pergerakan stok masuk dan keluar per batch."
        searchPlaceholder="Cari batch, produk, atau user"
        searchValue={search}
        onSearchChange={setSearch}
        actions={
          <button type="button" className="ghost-button" onClick={refresh}>
            Hari Ini
          </button>
        }
      />

      <PageState isLoading={isLoading} error={error} loadingText="Memuat ledger transaksi...">
        <>
          <section className="stats-grid">
            {data?.metrics.map((item) => (
              <Metric key={item.title} {...item} />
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
                >
                  {filter}
                </button>
              ))}
            </div>
            <span>Ledger aktif: {ledger.length} entri</span>
          </div>

          <section className="content-grid products-grid">
            <Panel title="Ledger Transaksi" extra={`Menampilkan ${ledger.length} entri`}>
              <div className="table">
                <div className="table-head transactions-table">
                  <span>Tipe</span>
                  <span>Produk / Batch</span>
                  <span>Qty</span>
                  <span>User</span>
                  <span>Waktu</span>
                  <span>Catatan</span>
                </div>
                {transactionTable.paginatedRows.map((row) => (
                  <div key={`${row.type}-${row.product}-${row.time}`} className="table-row transactions-table">
                    <span className={`text-${row.tone}`}>{row.type}</span>
                    <span>{row.product}</span>
                    <span className={`text-${row.tone}`}>{row.quantity}</span>
                    <span>{row.user}</span>
                    <span>{row.time}</span>
                    <span>{row.note}</span>
                  </div>
                ))}
              </div>
              <TablePagination {...transactionTable} />
            </Panel>

            <div className="stack-column">
              <Panel title="Komposisi Tipe">
                {data?.composition.map((item) => (
                  <ProgressRow key={item.label} {...item} />
                ))}
              </Panel>

              <Panel title="Anomali Audit">
                <div className="note-list">
                  {data?.anomalies.map((item, index) => (
                    <div
                      key={item}
                      className={`note-card${index === 0 ? " tone-danger" : " tone-warning"}`}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          </section>
        </>
      </PageState>
    </>
  );
}

function Metric({ title, value, caption, tone = "default" }) {
  return (
    <article className={`stat-card tone-${tone}`}>
      <div className="stat-label">{title}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-hint">{caption}</div>
    </article>
  );
}

function ProgressRow({ label, value, width, tone }) {
  return (
    <div className="progress-row">
      <div className="progress-meta">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="progress-track">
        <div className={`progress-bar is-${tone}`} style={{ width }} />
      </div>
    </div>
  );
}
