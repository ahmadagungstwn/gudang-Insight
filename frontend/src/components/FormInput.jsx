export function FormInput({
  label,
  value,
  onChange,
  type = "text",
  required = true,
  min,
  autoComplete,
  name,
}) {
  const resolvedMin = min ?? (type === "number" ? "1" : undefined);
  const resolvedAutoComplete =
    autoComplete ?? (type === "password" ? "new-password" : undefined);

  return (
    <label className="field-block">
      <span>{label}</span>
      <input
        className="input-control"
        type={type}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        min={resolvedMin}
        autoComplete={resolvedAutoComplete}
      />
    </label>
  );
}
