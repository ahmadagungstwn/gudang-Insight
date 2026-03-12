import { useDeferredValue, useEffect, useState } from "react";
import { api } from "../lib/api";
import { ModalShell } from "../components/ModalShell";
import { PageHeader } from "../components/PageHeader";
import { PageState } from "../components/PageState";
import { Panel } from "../components/Panel";
import { SearchableSelect } from "../components/SearchableSelect";
import { TablePagination } from "../components/TablePagination";
import { useApiData } from "../hooks/useApiData";
import { useTablePagination } from "../hooks/useTablePagination";

const initialForm = {
  name: "",
  sku: "",
  unit: "Pcs",
  rackLocation: "",
  minStock: "20",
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
        return row.sku.startsWith("SKU-");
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
        eyebrow="Master Data"
        title="Produk"
        description="Kelola SKU, unit, lokasi rak, dan batas stok minimum."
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

      <PageState isLoading={isLoading} error={error} loadingText="Memuat data produk...">
        <>
          <section className="stats-grid">
            {data?.metrics.map((item) => (
              <Metric key={item.title} {...item} />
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
              <div className="table">
                <div className="table-head products-table">
                  <span>Nama Produk</span>
                  <span>SKU</span>
                  <span>Unit</span>
                  <span>Rak</span>
                  <span>Min Stock</span>
                  <span>Status</span>
                </div>
                {productTable.paginatedRows.map((row) => (
                  <div key={row.sku} className="table-row products-table">
                    <span>{row.name}</span>
                    <span>{row.sku}</span>
                    <span>{row.unit}</span>
                    <span>{row.rack}</span>
                    <span>{row.minStock}</span>
                    <span className={`text-${row.tone}`}>{row.status}</span>
                  </div>
                ))}
              </div>
              <TablePagination {...productTable} />
            </Panel>

            <div className="stack-column">
              <Panel title="Perlu Review">
                <div className="note-list">
                  {data?.reviewNotes.map((note, index) => (
                    <div
                      key={note}
                      className={`note-card${index === 0 ? " tone-warning" : ""}`}
                    >
                      {note}
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel title="Distribusi Rak">
                {data?.rackDistribution.map((item) => (
                  <ProgressRow key={item.label} {...item} />
                ))}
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
              {formMessage ? <div className="form-message">{formMessage}</div> : null}
              {formError ? <div className="form-message is-error">{formError}</div> : null}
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

function FormInput({ label, value, onChange, type = "text" }) {
  return (
    <label className="field-block">
      <span>{label}</span>
      <input
        className="input-control"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
