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
        title="Stok Masuk"
        description="Catat penerimaan barang dan identitas batch secara lengkap."
        actions={
          <button
            type="submit"
            form={formId}
            className="primary-button"
            disabled={
              isSaving
              || !data?.selectOptions.products.length
              || !data?.selectOptions.users.length
            }
          >
            {isSaving ? "Menyimpan..." : "Catat Stok Masuk"}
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
        loadingText="Memuat data stok masuk..."
      >
        <>
          <section className="stats-grid stats-grid-3">
            {data?.metrics.map((item) => (
              <StatCard key={item.title} {...item} />
            ))}
          </section>

          <section className="content-grid form-grid">
            <Panel title="Form Penerimaan">
              <form id={formId} className="interactive-form" onSubmit={handleSubmit}>
                <fieldset className="form-section">
                  <legend>Detail batch</legend>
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
                      label="Nomor Batch"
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
                      label="Tanggal Expiry"
                      type="date"
                      value={form.expiryDate}
                      onChange={(value) =>
                        setForm((current) => ({ ...current, expiryDate: value }))
                      }
                    />
                  </div>
                </fieldset>

                <fieldset className="form-section">
                  <legend>Penanggung jawab dan QC</legend>
                  <div className="form-grid-layout">
                    <SearchableSelect
                      label="Pengguna"
                      value={form.userId}
                      onChange={(value) => setForm((current) => ({ ...current, userId: value }))}
                      options={data?.selectOptions.users || []}
                      placeholder="Pilih pengguna"
                      searchPlaceholder="Cari pengguna"
                    />
                    <SearchableSelect
                      label="Status QC"
                      value={form.qcStatus}
                      onChange={(value) =>
                        setForm((current) => ({ ...current, qcStatus: value }))
                      }
                      options={[
                        { id: "released", name: "Lolos QC" },
                        { id: "pending", name: "Menunggu QC" },
                      ]}
                      placeholder="Pilih status"
                      searchPlaceholder="Cari status"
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
                <p className="form-helper">Stok dan ledger transaksi diperbarui setelah data lolos validasi.</p>
              </form>
            </Panel>

            <div className="stack-column">
              <Panel title="Penerimaan Terakhir">
                <div className="mini-list">
                  {data?.latestReceipts.length ? data.latestReceipts.map((row) => (
                    <MiniRow key={`${row.title}-${row.meta}`} {...row} />
                  )) : (
                    <div className="empty-state is-compact"><strong>Belum ada penerimaan</strong><span>Catatan terbaru akan tampil di sini.</span></div>
                  )}
                </div>
              </Panel>

              <Panel title="Antrian QC">
                <div className="note-list">
                  {data?.qcQueue.length ? data.qcQueue.map((row) => (
                    <div key={row.title} className={`note-card${row.tone === "warning" ? " tone-warning" : ""}`}>
                      <strong>{row.title}</strong><span>{row.note}</span>
                    </div>
                  )) : (
                    <div className="empty-state is-compact"><strong>Antrian QC kosong</strong><span>Batch berstatus menunggu akan muncul di sini.</span></div>
                  )}
                </div>
              </Panel>
            </div>
          </section>

          <Panel title="Riwayat Stok Masuk" extra={`${data?.history.length || 0} transaksi hari ini`}>
            <DataTable
              columns={[
                { key: "product", label: "Produk / Batch", render: (row) => <strong>{row.product}</strong> },
                { key: "quantity", label: "Jumlah", align: "right", render: (row) => <strong className="text-inbound">{row.quantity}</strong> },
                { key: "expiry", label: "Expiry" },
                { key: "user", label: "Pengguna" },
                { key: "time", label: "Waktu" },
              ]}
              rows={stockInTable.paginatedRows}
              getRowKey={(row) => `${row.product}-${row.time}`}
              emptyTitle="Belum ada stok masuk hari ini"
              emptyDescription="Gunakan form penerimaan untuk mencatat batch pertama."
            />
            <TablePagination {...stockInTable} />
          </Panel>
        </>
      </PageState>
    </>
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
