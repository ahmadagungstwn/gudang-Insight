import { useDeferredValue, useState } from "react";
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
  email: "",
  password: "",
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
        title="Pengguna"
        description="Kelola akun internal, peran operasional, dan status pengguna."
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

      {message ? (
        <div className="page-notice is-success" role="status">{message}</div>
      ) : null}

      <PageState
        isLoading={isLoading}
        error={error}
        onRetry={refresh}
        loadingText="Memuat data pengguna..."
      >
        <>
          <section className="stats-grid">
            {data?.metrics.map((item) => (
              <StatCard key={item.title} {...item} />
            ))}
          </section>

          <div className="filter-bar">
            <div className="pill-group" aria-label="Filter peran pengguna">
              {["Semua Peran", "Admin Gudang", "Operator", "Supervisor"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`pill${roleFilter === filter ? " is-active is-success" : ""}`}
                  onClick={() => setRoleFilter(filter)}
                  aria-pressed={roleFilter === filter}
                >
                  {filter}
                </button>
              ))}
            </div>
            <span>{rows.length} akun ditampilkan</span>
          </div>

          <section className="content-grid products-grid">
            <Panel title="Daftar Pengguna" extra={`${rows.length} pengguna`}>
              <DataTable
                columns={[
                  { key: "name", label: "Nama", render: (row) => <strong>{row.name}</strong> },
                  { key: "email", label: "Email" },
                  { key: "role", label: "Peran" },
                  { key: "status", label: "Status", render: (row) => <span className={`status-text text-${row.tone}`}>{row.status}</span> },
                  { key: "lastActive", label: "Aktivitas Terakhir" },
                ]}
                rows={userTable.paginatedRows}
                getRowKey={(row) => row.email}
                emptyTitle="Pengguna tidak ditemukan"
                emptyDescription="Ubah pencarian atau filter peran pengguna."
              />
              <TablePagination {...userTable} />
            </Panel>

            <Panel title="Aktivitas Terbaru">
              <div className="note-list">
                {data?.recentActivity.length ? data.recentActivity.map((item, index) => (
                  <div
                    key={item}
                    className={`note-card${index === 0 ? " tone-success" : ""}`}
                  >
                    {item}
                  </div>
                )) : (
                  <div className="empty-state is-compact"><strong>Belum ada aktivitas</strong><span>Transaksi terbaru pengguna akan muncul di sini.</span></div>
                )}
              </div>
            </Panel>
          </section>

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
                type="password"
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
              {formError ? <div className="form-message is-error" role="alert">{formError}</div> : null}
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
