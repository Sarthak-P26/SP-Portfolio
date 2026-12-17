// Reusable labeled on/off switch with hint and validation message.
export default function Toggle({ label, hint, error, checked, onChange, id = 'toggle-field' }) {
  return <div className="form-field"><div className="toggle-line"><label htmlFor={id}>{label}</label><input id={id} type="checkbox" role="switch" checked={checked} onChange={onChange} aria-invalid={Boolean(error)} /></div>{hint && <small className="field-hint">{hint}</small>}{error && <small className="field-error">{error}</small>}</div>;
}
