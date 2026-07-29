import { useEffect, useId, useMemo, useRef, useState } from "react";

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
  required = true,
}) {
  const labelId = useId();
  const listboxId = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const searchRef = useRef(null);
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
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      searchRef.current?.focus();
    } else {
      setQuery("");
    }
  }, [isOpen]);

  function handleSelect(optionId) {
    onChange(String(optionId));
    setIsOpen(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }

  return (
    <div className="field-block">
      <span id={labelId} className="field-label">
        {label}
      </span>
      <div ref={rootRef} className={`searchable-select${isOpen ? " is-open" : ""}`}>
        <button
          ref={triggerRef}
          type="button"
          className={`input-control select-trigger${selectedOption ? "" : " is-placeholder"}`}
          onClick={() => setIsOpen((current) => !current)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setIsOpen(true);
            }
          }}
          disabled={disabled}
          aria-labelledby={labelId}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-required={required}
        >
          <span>{selectedOption?.name || placeholder}</span>
          <span className="select-caret" aria-hidden="true">
            {isOpen ? "Tutup" : "Pilih"}
          </span>
        </button>

        {isOpen ? (
          <div className="select-dropdown">
            <label className="sr-only" htmlFor={`${listboxId}-search`}>
              {searchPlaceholder}
            </label>
            <input
              ref={searchRef}
              id={`${listboxId}-search`}
              className="input-control select-search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              autoComplete="off"
            />
            <div id={listboxId} className="select-options" role="listbox">
              {filteredOptions.length ? (
                filteredOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="option"
                    aria-selected={String(option.id) === String(value)}
                    className={`select-option${
                      String(option.id) === String(value) ? " is-selected" : ""
                    }`}
                    onClick={() => handleSelect(option.id)}
                  >
                    {option.name}
                  </button>
                ))
              ) : (
                <div className="select-empty" role="status">
                  Tidak ada opsi yang cocok.
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
