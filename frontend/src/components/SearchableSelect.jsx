import { useEffect, useMemo, useRef, useState } from "react";

function normalizeOption(option) {
  if (typeof option === "string") {
    return { id: option, name: option };
  }

  return {
    id: String(option.id),
    name: option.name || option.label || String(option.id),
  };
}

export function SearchableSelect({
  label,
  value,
  onChange,
  options,
  placeholder = "Pilih opsi",
  searchPlaceholder = "Cari opsi",
  disabled = false,
}) {
  const rootRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  const normalizedOptions = useMemo(
    () => options.map(normalizeOption),
    [options],
  );

  const selectedOption = normalizedOptions.find(
    (option) => String(option.id) === String(value),
  );

  const filteredOptions = normalizedOptions.filter((option) =>
    option.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  useEffect(() => {
    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
    }
  }, [isOpen]);

  function handleSelect(optionId) {
    onChange(String(optionId));
    setIsOpen(false);
  }

  return (
    <label className="field-block">
      <span>{label}</span>
      <div ref={rootRef} className={`searchable-select${isOpen ? " is-open" : ""}`}>
        <button
          type="button"
          className={`input-control select-trigger${selectedOption ? "" : " is-placeholder"}`}
          onClick={() => setIsOpen((current) => !current)}
          disabled={disabled}
        >
          <span>{selectedOption?.name || placeholder}</span>
          <span className="select-caret">{isOpen ? "-" : "+"}</span>
        </button>

        {isOpen ? (
          <div className="select-dropdown">
            <input
              className="input-control select-search-input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              autoFocus
            />
            <div className="select-options">
              {filteredOptions.length ? (
                filteredOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`select-option${
                      String(option.id) === String(value) ? " is-selected" : ""
                    }`}
                    onClick={() => handleSelect(option.id)}
                  >
                    {option.name}
                  </button>
                ))
              ) : (
                <div className="select-empty">Tidak ada opsi yang cocok.</div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </label>
  );
}
