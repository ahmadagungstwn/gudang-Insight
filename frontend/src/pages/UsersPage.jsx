import { useDeferredValue, useState } from "react";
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
  email: "",
  password: "Gudang123!",
  role: "Operator",
  status: "Aktif",
};

export function UsersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("Semua Peran");
  const deferredSearch = useDeferredValue(search);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { data, isLoading, error, refresh } = useApiData("/api/users");

  const rows =
    data?.rows.filter((row) => {
      const keyword = deferredSearch.trim().toLowerCase();
      const matchesSearch = keyword
        ? `${row.name} ${row.email} ${row.role}`.toLowerCase().includes(keyword)
        : true;

      if (!matchesSearch) {
        return false;
      }

      if (roleFilter === "Semua Peran") {
        return true;
      }

      return row.role === roleFilter;
    }) || [];

  const userTable = useTablePagination(rows, 5);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");
    setFormError("");

    try {
      await api.post("/api/users", form);
      setMessage("Pengguna baru berhasil dibuat.");
      setForm(initialForm);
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
        eyebrow="Tim & Akses"
        title="Pengguna"
        description="Kelola admin, peran operasional, dan aktivitas terbaru pengguna."
        searchPlaceholder="Cari nama atau email"
        searchValue={search}
        onSearchChange={setSearch}
        actions={
          <button
            type="button"
            className="primary-button success"
            onClick={() => setIsModalOpen(true)}
          >
            Tambah Pengguna
          </button>
        }
      />

      <PageState isLoading={isLoading} error={error} loadingText="Memuat data pengguna...">
        <>
          <section className="stats-grid">
            {data?.metrics.map((item) => (
              <Metric key={item.title} {...item} />
            ))}
          </section>

          <section className="content-grid products-grid">
            <Panel title="Daftar Pengguna" extra={`${rows.length} user aktif`}>
              <div className="table">
                <div className="table-head users-table">
                  <span>Nama</span>
                  <span>Email</span>
                  <span>Peran</span>
                  <span>Status</span>
                  <span>Last Active</span>
                </div>
                {userTable.paginatedRows.map((row) => (
                  <div key={row.email} className="table-row users-table">
                    <span>{row.name}</span>
                    <span>{row.email}</span>
                    <span>{row.role}</span>
                    <span className={`text-${row.tone}`}>{row.status}</span>
                    <span>{row.lastActive}</span>
                  </div>
                ))}
              </div>
              <TablePagination {...userTable} />
            </Panel>

            <div className="stack-column">
              <Panel title="Hak Akses">
                <div className="note-list">
                  {data?.accessNotes.map((item) => (
                    <div key={item} className="note-card">
                      {item}
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel title="Aktivitas Terbaru">
                <div className="note-list">
                  {data?.recentActivity.map((item, index) => (
                    <div
                      key={item}
                      className={`note-card${index === 0 ? " tone-success" : ""}`}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          </section>

          <div className="filter-bar">
            <div className="pill-group">
              {["Semua Peran", "Admin Gudang", "Operator", "Supervisor"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`pill${roleFilter === filter ? " is-active is-success" : ""}`}
                  onClick={() => setRoleFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
            <span>Sinkron user terakhir: {rows.length} akun aktif</span>
          </div>

          <ModalShell
            title="Tambah Pengguna"
            open={isModalOpen}
            onClose={() => setIsModalOpen(false)}
          >
            <form className="interactive-form" onSubmit={handleSubmit}>
              <FormInput
                label="Nama"
                value={form.name}
                onChange={(value) => setForm((current) => ({ ...current, name: value }))}
              />
              <FormInput
                label="Email"
                type="email"
                value={form.email}
                onChange={(value) => setForm((current) => ({ ...current, email: value }))}
              />
              <FormInput
                label="Password"
                type="text"
                value={form.password}
                onChange={(value) =>
                  setForm((current) => ({ ...current, password: value }))
                }
              />
              <div className="form-grid-layout">
                <SearchableSelect
                  label="Peran"
                  value={form.role}
                  onChange={(value) => setForm((current) => ({ ...current, role: value }))}
                  options={["Admin Gudang", "Operator", "Supervisor"]}
                  placeholder="Pilih peran"
                  searchPlaceholder="Cari peran"
                />
                <SearchableSelect
                  label="Status"
                  value={form.status}
                  onChange={(value) =>
                    setForm((current) => ({ ...current, status: value }))
                  }
                  options={["Aktif", "Idle"]}
                  placeholder="Pilih status"
                  searchPlaceholder="Cari status"
                />
              </div>
              {message ? <div className="form-message">{message}</div> : null}
              {formError ? <div className="form-message is-error">{formError}</div> : null}
              <button type="submit" className="primary-button success" disabled={isSaving}>
                {isSaving ? "Membuat..." : "Tambah Pengguna"}
              </button>
            </form>
          </ModalShell>
        </>
      </PageState>
    </>
  );
}

function Metric({ title, value, caption }) {
  return (
    <article className="stat-card">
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
