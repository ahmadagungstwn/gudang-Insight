import { useDeferredValue, useEffect, useState } from "react";
import { api } from "../lib/api";
import { DataTable } from "../components/DataTable";
import { FormInput } from "../components/FormInput";
import { ModalShell } from "../components/ModalShell";
import { PageHeader } from "../components/PageHeader";
import { PageState } from "../components/PageState";
import { Panel } from "../components/Panel";
import { SearchableSelect } from "../components/SearchableSelect";
import { StatCard } from "../components/StatCard";
import { TablePagination } from "../components/TablePagination";
import { useApiData } from "../hooks/useApiData";
import { useTablePagination } from "../hooks/useTablePagination";

const initialForm = {
  name: "",
  sku: "",
  unit: "Pcs",
  rackLocation: "",
  minStock: "",
};

export function ProductsPage() {
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { data, isLoading, error, refresh } = useApiData("/api/products");

  useEffect(() => {
    setFormMessage("");
  }, [search, statusFilter]);

  const rows =
    data?.rows.filter((row) => {
      const keyword = deferredSearch.trim().toLowerCase();
      const matchesSearch = keyword
        ? `${row.name} ${row.sku} ${row.rack}`.toLowerCase().includes(keyword)
        : true;

      if (!matchesSearch) {
        return false;
      }

      if (statusFilter === "Semua") {
        return true;
      }

      if (statusFilter === "Stok Aman") {
        return row.status === "Aman";
      }

      if (statusFilter === "Stok Menipis") {
        return row.status !== "Aman";
      }

      if (statusFilter === "Baru Ditambahkan") {
        return row.isRecentlyAdded;
      }

      return true;
    }) || [];

  const productTable = useTablePagination(rows, 5);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setFormError("");
    setFormMessage("");

    try {
      await api.post("/api/products", {
        ...form,
        minStock: Number(form.minStock),
      });
      setForm(initialForm);
      setFormMessage("Produk baru berhasil ditambahkan.");
      setIsModalOpen(false);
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
        title="Produk"
        description="SKU, unit, lokasi rak, dan ambang stok minimum."
        searchPlaceholder="Cari nama produk atau SKU"
        searchValue={search}
        onSearchChange={setSearch}
        actions={
          <button
            type="button"
            className="primary-button"
            onClick={() => setIsModalOpen(true)}
          >
            Tambah Produk
          </button>
        }
      />

      {formMessage ? (
        <div className="page-notice is-success" role="status">
          {formMessage}
        </div>
      ) : null}

      <PageState
        isLoading={isLoading}
        error={error}
        onRetry={refresh}
        loadingText="Memuat data produk..."
      >
        <>
          <section className="stats-grid">
            {data?.metrics.map((item) => (
              <StatCard key={item.title} {...item} />
            ))}
          </section>

          <div className="filter-bar">
            <div className="pill-group">
              {["Semua", "Stok Aman", "Stok Menipis", "Baru Ditambahkan"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`pill${statusFilter === filter ? " is-active" : ""}`}
                  onClick={() => setStatusFilter(filter)}
                  aria-pressed={statusFilter === filter}
                >
                  {filter}
                </button>
              ))}
            </div>
            <span>Menampilkan {rows.length} produk</span>
          </div>

          <section className="content-grid products-grid">
            <Panel
              title="Daftar Produk"
              extra={`${rows.length} dari ${data?.rows.length || 0} produk`}
            >
              <DataTable
                columns={[
                  {
                    key: "name",
                    label: "Nama Produk",
                    render: (row) => <strong>{row.name}</strong>,
                  },
                  { key: "sku", label: "SKU" },
                  { key: "unit", label: "Unit" },
                  { key: "rack", label: "Rak" },
                  { key: "minStock", label: "Stok Minimum", align: "right" },
                  {
                    key: "status",
                    label: "Status",
                    render: (row) => <span className={`status-text text-${row.tone}`}>{row.status}</span>,
                  },
                ]}
                rows={productTable.paginatedRows}
                getRowKey={(row) => row.sku}
                emptyTitle="Produk tidak ditemukan"
                emptyDescription="Ubah pencarian atau filter untuk melihat produk lain."
              />
              <TablePagination {...productTable} />
            </Panel>

            <div className="stack-column">
              <Panel title="Perlu Review">
                <div className="note-list">
                  {data?.reviewNotes.length ? data.reviewNotes.map((note, index) => (
                    <div
                      key={note}
                      className={`note-card${index === 0 ? " tone-warning" : ""}`}
                    >
                      {note}
                    </div>
                  )) : (
                    <div className="empty-state is-compact"><strong>Tidak ada catatan review</strong><span>Masalah stok, batch, atau lokasi rak akan muncul di sini.</span></div>
                  )}
                </div>
              </Panel>

              <Panel title="Distribusi Rak">
                {data?.rackDistribution.length ? data.rackDistribution.map((item) => (
                  <ProgressRow key={item.label} {...item} />
                )) : (
                  <div className="empty-state is-compact"><strong>Belum ada distribusi rak</strong><span>Tambahkan produk untuk mulai memetakan lokasi penyimpanan.</span></div>
                )}
              </Panel>
            </div>
          </section>

          <ModalShell
            title="Tambah Produk"
            open={isModalOpen}
            onClose={() => setIsModalOpen(false)}
          >
            <form className="interactive-form" onSubmit={handleSubmit}>
              <FormInput
                label="Nama Produk"
                value={form.name}
                onChange={(value) => setForm((current) => ({ ...current, name: value }))}
              />
              <FormInput
                label="SKU"
                value={form.sku}
                onChange={(value) => setForm((current) => ({ ...current, sku: value }))}
              />
              <div className="form-grid-layout">
                <SearchableSelect
                  label="Unit"
                  value={form.unit}
                  onChange={(value) => setForm((current) => ({ ...current, unit: value }))}
                  options={["Pcs", "Box", "Botol", "Strip"]}
                  placeholder="Pilih unit"
                  searchPlaceholder="Cari unit"
                />
                <FormInput
                  label="Min Stock"
                  type="number"
                  value={form.minStock}
                  onChange={(value) =>
                    setForm((current) => ({ ...current, minStock: value }))
                  }
                />
              </div>
              <FormInput
                label="Lokasi Rak"
                value={form.rackLocation}
                onChange={(value) =>
                  setForm((current) => ({ ...current, rackLocation: value }))
                }
              />
              {formError ? <div className="form-message is-error" role="alert">{formError}</div> : null}
              <button type="submit" className="primary-button" disabled={isSaving}>
                {isSaving ? "Menyimpan..." : "Tambah Produk"}
              </button>
            </form>
          </ModalShell>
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
