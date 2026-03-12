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
  batchId: "",
  quantity: "",
  userId: "",
  kind: "Distribusi",
  notes: "",
};

export function StockOutPage() {
  const { data, isLoading, error, refresh } = useApiData("/api/stock-out");
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const formId = "stock-out-form";

  useEffect(() => {
    if (!data?.draft) {
      return;
    }

    const selectedBatch = data.eligibleBatches.find(
      (item) => item.label.endsWith(data.draft.batchNumber),
    );

    setForm({
      batchId: selectedBatch ? String(selectedBatch.id) : "",
      quantity: String(data.draft.quantity || ""),
      userId: data.draft.userId || "",
      kind: data.draft.type || "Distribusi",
      notes: data.draft.notes || "",
    });
  }, [data]);

  const stockOutTable = useTablePagination(data?.history || [], 5);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");
    setFormError("");

    try {
      await api.post("/api/stock-out", {
        ...form,
        batchId: Number(form.batchId),
        quantity: Number(form.quantity),
      });
      setMessage("Stok keluar berhasil diproses.");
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
        eyebrow="Distribusi"
        title="Stok Keluar"
        description="Proses pemakaian, distribusi, dan pemotongan stok per batch."
        searchPlaceholder="Prioritas Hari Ini"
        actions={
          <button
            type="submit"
            form={formId}
            className="secondary-button"
            disabled={isSaving}
          >
            {isSaving ? "Memproses..." : "Kirim Permintaan"}
          </button>
        }
      />

      <PageState isLoading={isLoading} error={error} loadingText="Memuat data stok keluar...">
        <>
          <section className="stats-grid stats-grid-3">
            {data?.metrics.map((item) => (
              <Metric key={item.title} {...item} />
            ))}
          </section>

          <section className="content-grid form-grid">
            <Panel title="Form Pengeluaran">
              <form id={formId} className="interactive-form" onSubmit={handleSubmit}>
                <div className="form-grid-layout">
                  <SearchableSelect
                    label="Batch"
                    value={form.batchId}
                    onChange={(value) => setForm((current) => ({ ...current, batchId: value }))}
                    options={data?.eligibleBatches.map((item) => ({
                      id: String(item.id),
                      name: `${item.label} | ${item.currentQuantity} unit`,
                    })) || []}
                    placeholder="Pilih batch"
                    searchPlaceholder="Cari batch"
                  />
                  <FormInput
                    label="Kuantitas"
                    type="number"
                    value={form.quantity}
                    onChange={(value) => setForm((current) => ({ ...current, quantity: value }))}
                  />
                  <SearchableSelect
                    label="Tipe"
                    value={form.kind}
                    onChange={(value) => setForm((current) => ({ ...current, kind: value }))}
                    options={[
                      { id: "Distribusi", name: "Distribusi" },
                      { id: "Pemakaian", name: "Pemakaian" },
                    ]}
                    placeholder="Pilih tipe"
                    searchPlaceholder="Cari tipe"
                  />
                  <SearchableSelect
                    label="User"
                    value={form.userId}
                    onChange={(value) => setForm((current) => ({ ...current, userId: value }))}
                    options={data?.selectOptions.users || []}
                    placeholder="Pilih user"
                    searchPlaceholder="Cari user"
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
                <div className="status-banner is-danger mt-2">
                  <span>Stok batch akan dihitung ulang otomatis</span>
                  <span>Validasi FIFO tetap dijaga di backend</span>
                </div>
              </form>
            </Panel>

            <div className="stack-column">
              <Panel title="Prioritas Keluar">
                <div className="note-list">
                  {data?.priorityNotes.map((item) => (
                    <div key={item.text} className={`note-card tone-${item.tone}`}>
                      {item.text}
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel title="Approval">
                <div className="mini-list">
                  {data?.approvals.map((item) => (
                    <MiniRow key={item.title} {...item} />
                  ))}
                </div>
              </Panel>
            </div>
          </section>

          <Panel title="Riwayat Stok Keluar" extra={`${data?.history.length || 0} transaksi hari ini`}>
            <div className="table">
              <div className="table-head stockout-table">
                <span>Produk / Batch</span>
                <span>Qty</span>
                <span>Tipe</span>
                <span>User</span>
                <span>Waktu</span>
              </div>
              {stockOutTable.paginatedRows.map((row) => (
                <div key={`${row.product}-${row.time}`} className="table-row stockout-table">
                  <span>{row.product}</span>
                  <span className="text-outbound">{row.quantity}</span>
                  <span>{row.type}</span>
                  <span>{row.user}</span>
                  <span>{row.time}</span>
                </div>
              ))}
            </div>
            <TablePagination {...stockOutTable} />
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
      <span>{value}</span>
      <span className={`text-${tone}`}>{meta}</span>
    </div>
  );
}
