// Reusable labeled text input with hint and validation message.
export default function TextField({ label, hint, error, ...props }) {
  const id = props.id || `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return <div className="form-field"><label htmlFor={id}>{label}</label><input id={id} {...props} aria-invalid={Boolean(error)} aria-describedby={`${id}-hint ${id}-error`} />{hint && <small id={`${id}-hint`} className="field-hint">{hint}</small>}{error && <small id={`${id}-error`} className="field-error">{error}</small>}</div>;
}
