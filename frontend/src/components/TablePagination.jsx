export function TablePagination({
  page,
  setPage,
  pageSize,
  setPageSize,
  totalPages,
}) {
  return (
    <div className="table-pagination">
      <div className="table-pagination-group">
        <span className="table-pagination-label">Rows</span>
        {[5, 10, 15].map((size) => (
          <button
            key={size}
            type="button"
            className={`pagination-chip${pageSize === size ? " is-active" : ""}`}
            onClick={() => setPageSize(size)}
          >
            {size}
          </button>
        ))}
      </div>

      <div className="table-pagination-group">
        <button
          type="button"
          className="pagination-chip"
          onClick={() => setPage((current) => Math.max(1, current - 1))}
          disabled={page === 1}
        >
          Prev
        </button>
        <span className="table-pagination-label">
          Page {page} / {totalPages}
        </span>
        <button
          type="button"
          className="pagination-chip"
          onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          disabled={page === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}
