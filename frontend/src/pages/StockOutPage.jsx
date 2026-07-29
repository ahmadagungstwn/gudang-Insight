import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { DataTable } from "../components/DataTable";
import { FormInput } from "../components/FormInput";
import { PageHeader } from "../components/PageHeader";
import { PageState } from "../components/PageState";
import { Panel } from "../components/Panel";
import { SearchableSelect } from "../components/SearchableSelect";
import { StatCard } from "../components/StatCard";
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

    setForm({
      batchId: data.draft.batchId ? String(data.draft.batchId) : "",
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
        title="Stok Keluar"
        description="Catat distribusi atau pemakaian dari batch yang tersedia."
        actions={
          <button
            type="submit"
            form={formId}
            className="primary-button"
            disabled={
              isSaving
              || !data?.eligibleBatches.length
              || !data?.selectOptions.users.length
            }
          >
            {isSaving ? "Memproses..." : "Proses Stok Keluar"}
          </button>
        }
      />

      {message ? (
        <div className="page-notice is-success" role="status">{message}</div>
      ) : null}

      <PageState
        isLoading={isLoading}
        error={error}
        onRetry={refresh}
        loadingText="Memuat data stok keluar..."
      >
        <>
          <section className="stats-grid stats-grid-3">
            {data?.metrics.map((item) => (
              <StatCard key={item.title} {...item} />
            ))}
          </section>

          <section className="content-grid form-grid">
            <Panel title="Form Pengeluaran">
              <form id={formId} className="interactive-form" onSubmit={handleSubmit}>
                <fieldset className="form-section">
                  <legend>Batch dan jumlah</legend>
                  <div className="form-grid-layout">
                    <SearchableSelect
                      label="Batch"
                      value={form.batchId}
                      onChange={(value) => setForm((current) => ({ ...current, batchId: value }))}
                      options={data?.eligibleBatches.map((item) => ({
                        id: String(item.id),
                        name: `${item.label} - ${item.currentQuantity} unit tersedia`,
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
                  </div>
                </fieldset>

                <fieldset className="form-section">
                  <legend>Tujuan dan penanggung jawab</legend>
                  <div className="form-grid-layout">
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
                      label="Pengguna"
                      value={form.userId}
                      onChange={(value) => setForm((current) => ({ ...current, userId: value }))}
                      options={data?.selectOptions.users || []}
                      placeholder="Pilih pengguna"
                      searchPlaceholder="Cari pengguna"
                    />
                  </div>
                  <label className="field-block">
                    <span className="field-label">Catatan</span>
                    <textarea
                      className="textarea-control"
                      value={form.notes}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, notes: event.target.value }))
                      }
                    />
                  </label>
                </fieldset>
                {formError ? <div className="form-message is-error" role="alert">{formError}</div> : null}
                <p className="form-helper">Kuantitas batch diperbarui setelah validasi stok di backend.</p>
              </form>
            </Panel>

            <Panel title="Prioritas Keluar">
              <div className="note-list">
                {data?.priorityNotes.length ? data.priorityNotes.map((item) => (
                  <div key={item.text} className={`note-card tone-${item.tone}`}>
                    {item.text}
                  </div>
                )) : (
                  <div className="empty-state is-compact"><strong>Tidak ada prioritas khusus</strong><span>Batch dengan expiry terdekat akan muncul di sini.</span></div>
                )}
              </div>
            </Panel>
          </section>

          <Panel title="Riwayat Stok Keluar" extra={`${data?.history.length || 0} transaksi hari ini`}>
            <DataTable
              columns={[
                { key: "product", label: "Produk / Batch", render: (row) => <strong>{row.product}</strong> },
                { key: "quantity", label: "Jumlah", align: "right", render: (row) => <strong className="text-outbound">{row.quantity}</strong> },
                { key: "type", label: "Tipe" },
                { key: "user", label: "Pengguna" },
                { key: "time", label: "Waktu" },
              ]}
              rows={stockOutTable.paginatedRows}
              getRowKey={(row) => `${row.product}-${row.time}`}
              emptyTitle="Belum ada stok keluar hari ini"
              emptyDescription="Gunakan form pengeluaran untuk mencatat transaksi pertama."
            />
            <TablePagination {...stockOutTable} />
          </Panel>
        </>
      </PageState>
    </>
  );
}
