import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { PageHeader } from "../components/PageHeader";
import { PageState } from "../components/PageState";
import { Panel } from "../components/Panel";
import { SearchableSelect } from "../components/SearchableSelect";
import { TablePagination } from "../components/TablePagination";
import { useApiData } from "../hooks/useApiData";
import { useTablePagination } from "../hooks/useTablePagination";

const initialForm = {
  productId: "",
  batchNumber: "",
  quantity: "",
  expiryDate: "",
  userId: "",
  notes: "",
  qcStatus: "released",
};

export function StockInPage() {
  const { data, isLoading, error, refresh } = useApiData("/api/stock-in");
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const formId = "stock-in-form";

  useEffect(() => {
    if (!data?.draft) {
      return;
    }

    setForm({
      productId: String(data.draft.productId || ""),
      batchNumber: data.draft.batchNumber || "",
      quantity: String(data.draft.quantity || ""),
      expiryDate: data.draft.expiryDate || "",
      userId: data.draft.userId || "",
      notes: data.draft.notes || "",
      qcStatus: "released",
    });
  }, [data]);

  const stockInTable = useTablePagination(data?.history || [], 5);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");
    setFormError("");

    try {
      await api.post("/api/stock-in", {
        ...form,
        productId: Number(form.productId),
        quantity: Number(form.quantity),
      });
      setMessage("Stok masuk berhasil dicatat.");
      await refresh();
    } catch (requestError) {
      setFormError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Operasional"
        title="Stok Masuk"
        description="Catat penerimaan batch baru, expiry, dan penanggung jawab."
        searchPlaceholder="Shift Pagi"
        actions={
          <button
            type="submit"
            form={formId}
            className="primary-button"
            disabled={isSaving}
          >
            {isSaving ? "Menyimpan..." : "Simpan Draft"}
          </button>
        }
      />

      <PageState isLoading={isLoading} error={error} loadingText="Memuat data stok masuk...">
        <>
          <section className="stats-grid stats-grid-3">
            {data?.metrics.map((item) => (
              <Metric key={item.title} {...item} />
            ))}
          </section>

          <section className="content-grid form-grid">
            <Panel title="Form Penerimaan">
              <form id={formId} className="interactive-form" onSubmit={handleSubmit}>
                <div className="form-grid-layout">
                  <SearchableSelect
                    label="Produk"
                    value={form.productId}
                    onChange={(value) => setForm((current) => ({ ...current, productId: value }))}
                    options={data?.selectOptions.products || []}
                    placeholder="Pilih produk"
                    searchPlaceholder="Cari produk"
                  />
                  <FormInput
                    label="Batch Number"
                    value={form.batchNumber}
                    onChange={(value) =>
                      setForm((current) => ({ ...current, batchNumber: value }))
                    }
                  />
                  <FormInput
                    label="Kuantitas"
                    type="number"
                    value={form.quantity}
                    onChange={(value) => setForm((current) => ({ ...current, quantity: value }))}
                  />
                  <FormInput
                    label="Expiry Date"
                    type="date"
                    value={form.expiryDate}
                    onChange={(value) =>
                      setForm((current) => ({ ...current, expiryDate: value }))
                    }
                  />
                  <SearchableSelect
                    label="User"
                    value={form.userId}
                    onChange={(value) => setForm((current) => ({ ...current, userId: value }))}
                    options={data?.selectOptions.users || []}
                    placeholder="Pilih user"
                    searchPlaceholder="Cari user"
                  />
                  <SearchableSelect
                    label="QC Status"
                    value={form.qcStatus}
                    onChange={(value) =>
                      setForm((current) => ({ ...current, qcStatus: value }))
                    }
                    options={[
                      { id: "released", name: "released" },
                      { id: "pending", name: "pending" },
                    ]}
                    placeholder="Pilih status"
                    searchPlaceholder="Cari status"
                  />
                </div>
                <label className="field-block">
                  <span>Catatan</span>
                  <textarea
                    className="textarea-control"
                    value={form.notes}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, notes: event.target.value }))
                    }
                  />
                </label>
                {message ? <div className="form-message">{message}</div> : null}
                {formError ? <div className="form-message is-error">{formError}</div> : null}
                <div className="status-banner is-success">
                  <span>Status draft siap disimpan</span>
                  <span>Estimasi update stok: instan</span>
                </div>
              </form>
            </Panel>

            <div className="stack-column">
              <Panel title="Penerimaan Terakhir">
                <div className="mini-list">
                  {data?.latestReceipts.map((row) => (
                    <MiniRow key={`${row.title}-${row.meta}`} {...row} />
                  ))}
                </div>
              </Panel>

              <Panel title="Antrian QC">
                <div className="note-list">
                  {data?.qcQueue.map((row) => (
                    <div key={row.title} className={`note-card${row.tone === "warning" ? " tone-warning" : ""}`}>
                      {row.title} | {row.note}
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          </section>

          <Panel title="Riwayat Stok Masuk" extra={`${data?.history.length || 0} transaksi hari ini`}>
            <div className="table">
              <div className="table-head stockin-table">
                <span>Produk / Batch</span>
                <span>Qty</span>
                <span>Expiry</span>
                <span>User</span>
                <span>Waktu</span>
              </div>
              {stockInTable.paginatedRows.map((row) => (
                <div key={`${row.product}-${row.time}`} className="table-row stockin-table">
                  <span>{row.product}</span>
                  <span className="text-inbound">{row.quantity}</span>
                  <span>{row.expiry}</span>
                  <span>{row.user}</span>
                  <span>{row.time}</span>
                </div>
              ))}
            </div>
            <TablePagination {...stockInTable} />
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

function FormInput({ label, value, onChange, type = "text" }) {
  return (
    <label className="field-block">
      <span>{label}</span>
      <input className="input-control" type={type} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function MiniRow({ title, value, meta, tone }) {
  return (
    <div className="mini-row">
      <span>{title}</span>
      <span className={`text-${tone}`}>{value}</span>
      <span>{meta}</span>
    </div>
  );
}
