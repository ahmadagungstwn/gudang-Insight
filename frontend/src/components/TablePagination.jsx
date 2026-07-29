export function TablePagination({
  page,
  setPage,
  pageSize,
  setPageSize,
  totalPages,
}) {
  return (
    <nav className="table-pagination" aria-label="Paginasi tabel">
      <label className="page-size-control">
        <span>Baris per halaman</span>
        <select
          value={pageSize}
          onChange={(event) => setPageSize(Number(event.target.value))}
        >
          {[5, 10, 15].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>

      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-button"
          onClick={() => setPage((current) => Math.max(1, current - 1))}
          disabled={page === 1}
        >
          Sebelumnya
        </button>
        <span className="pagination-status" aria-live="polite">
          Halaman {page} dari {totalPages}
        </span>
        <button
          type="button"
          className="pagination-button"
          onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          disabled={page === totalPages}
        >
          Berikutnya
        </button>
      </div>
    </nav>
  );
}
