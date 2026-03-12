import { useDeferredValue, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { PageState } from "../components/PageState";
import { Panel } from "../components/Panel";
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
        eyebrow="Kontrol Batch"
        title="Batch"
        description="Monitor quantity, expiry date, dan rotasi batch aktif."
        searchPlaceholder="Cari nomor batch atau produk"
        searchValue={search}
        onSearchChange={setSearch}
        actions={
          <button type="button" className="secondary-button" onClick={refresh}>
            Ekspor Batch
          </button>
        }
      />

      <PageState isLoading={isLoading} error={error} loadingText="Memuat data batch...">
        <>
          <section className="stats-grid">
            {data?.metrics.map((item) => (
              <Metric key={item.title} {...item} />
            ))}
          </section>

          <section className="content-grid form-grid">
            <Panel title="Gelombang Expiry">
              {data?.expiryBands.map((item) => (
                <ProgressRow key={item.label} {...item} />
              ))}
              <div className="note-list compact">
                {data?.urgentNotes.map((item) => (
                  <div key={item.text} className={`note-card tone-${item.tone}`}>
                    {item.text}
                  </div>
                ))}
              </div>
            </Panel>

            <div className="stack-column">
              <Panel title="Status Batch">
                <div className="mini-list">
                  {data?.statusList.map((item) => (
                    <MiniRow key={item.title} {...item} />
                  ))}
                </div>
              </Panel>

              <Panel title="Catatan Audit">
                <div className="note-list">
                  {data?.auditNotes.map((item) => (
                    <div key={item} className="note-card">
                      {item}
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          </section>

          <Panel title="Daftar Batch" extra={`${rows.length} dari ${data?.rows.length || 0} batch`}>
            <div className="table">
              <div className="table-head batch-table">
                <span>Batch</span>
                <span>Produk</span>
                <span>Qty</span>
                <span>Expiry</span>
                <span>Status</span>
              </div>
              {batchTable.paginatedRows.map((row) => (
                <div key={row.batch} className="table-row batch-table">
                  <span>{row.batch}</span>
                  <span>{row.product}</span>
                  <span>{row.quantity}</span>
                  <span>{row.expiry}</span>
                  <span className={`text-${row.tone}`}>{row.status}</span>
                </div>
              ))}
            </div>
            <TablePagination {...batchTable} />
          </Panel>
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

function MiniRow({ title, value, meta, tone }) {
  return (
    <div className="mini-row">
      <span>{title}</span>
      <span>{value}</span>
      <span className={`text-${tone}`}>{meta}</span>
    </div>
  );
}
