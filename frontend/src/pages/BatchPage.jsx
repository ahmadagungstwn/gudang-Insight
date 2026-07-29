import { useDeferredValue, useState } from "react";
import { DataTable } from "../components/DataTable";
import { PageHeader } from "../components/PageHeader";
import { PageState } from "../components/PageState";
import { Panel } from "../components/Panel";
import { StatCard } from "../components/StatCard";
import { TablePagination } from "../components/TablePagination";
import { useApiData } from "../hooks/useApiData";
import { useTablePagination } from "../hooks/useTablePagination";

export function BatchPage() {
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const { data, isLoading, error, refresh } = useApiData("/api/batches");

  const rows =
    data?.rows.filter((row) => {
      const keyword = deferredSearch.trim().toLowerCase();
      return keyword
        ? `${row.batch} ${row.product} ${row.status}`.toLowerCase().includes(keyword)
        : true;
    }) || [];

  const batchTable = useTablePagination(rows, 5);

  return (
    <>
      <PageHeader
        title="Batch"
        description="Pantau quantity, status QC, expiry, dan prioritas rotasi batch."
        searchPlaceholder="Cari nomor batch atau produk"
        searchValue={search}
        onSearchChange={setSearch}
        actions={
          <button type="button" className="secondary-button" onClick={refresh}>
            Muat ulang
          </button>
        }
      />

      <PageState
        isLoading={isLoading}
        error={error}
        onRetry={refresh}
        loadingText="Memuat data batch..."
      >
        <>
          <section className="stats-grid">
            {data?.metrics.map((item) => (
              <StatCard key={item.title} {...item} />
            ))}
          </section>

          <section className="content-grid form-grid">
            <Panel title="Gelombang Expiry">
              {data?.expiryBands.length ? data.expiryBands.map((item) => (
                <ProgressRow key={item.label} {...item} />
              )) : (
                <div className="empty-state is-compact"><strong>Belum ada data expiry</strong><span>Rentang kedaluwarsa akan muncul setelah batch dibuat.</span></div>
              )}
              <div className="note-list compact">
                {data?.urgentNotes.length ? data.urgentNotes.map((item) => (
                  <div key={item.text} className={`note-card tone-${item.tone}`}>
                    {item.text}
                  </div>
                )) : (
                  <div className="empty-state is-compact"><strong>Tidak ada batch urgent</strong><span>Risiko expiry terdekat akan muncul di sini.</span></div>
                )}
              </div>
            </Panel>

            <div className="stack-column">
              <Panel title="Status Batch">
                <div className="mini-list">
                  {data?.statusList.length ? data.statusList.map((item) => (
                    <MiniRow key={item.title} {...item} />
                  )) : (
                    <div className="empty-state is-compact"><strong>Belum ada batch aktif</strong><span>Catat stok masuk untuk membuat batch pertama.</span></div>
                  )}
                </div>
              </Panel>

              <Panel title="Catatan Audit">
                <div className="note-list">
                  {data?.auditNotes.length ? data.auditNotes.map((item) => (
                    <div key={item} className="note-card">
                      {item}
                    </div>
                  )) : (
                    <div className="empty-state is-compact"><strong>Tidak ada catatan audit</strong><span>Transaksi bertipe review akan tampil di sini.</span></div>
                  )}
                </div>
              </Panel>
            </div>
          </section>

          <Panel title="Daftar Batch" extra={`${rows.length} dari ${data?.rows.length || 0} batch`}>
            <DataTable
              columns={[
                { key: "batch", label: "Batch", render: (row) => <strong>{row.batch}</strong> },
                { key: "product", label: "Produk" },
                { key: "quantity", label: "Jumlah", align: "right" },
                { key: "expiry", label: "Expiry" },
                { key: "status", label: "Status", render: (row) => <span className={`status-text text-${row.tone}`}>{row.status}</span> },
              ]}
              rows={batchTable.paginatedRows}
              getRowKey={(row) => row.batch}
              emptyTitle="Batch tidak ditemukan"
              emptyDescription="Ubah pencarian atau catat stok masuk untuk membuat batch baru."
            />
            <TablePagination {...batchTable} />
          </Panel>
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

function MiniRow({ title, value, meta, tone }) {
  return (
    <div className="mini-row">
      <span>{title}</span>
      <span>{value}</span>
      <span className={`text-${tone}`}>{meta}</span>
    </div>
  );
}
