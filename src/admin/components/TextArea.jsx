// Reusable labeled multiline input with an optional word counter.
import { useId } from 'react';
export default function TextArea({ label, hint, error, value = '', wordLimit, ...props }) {
  const generatedId = useId();
  const id = props.id || `area-${generatedId}`;
  const words = String(value).trim() ? String(value).trim().split(/\s+/).length : 0;
  return <div className="form-field"><label htmlFor={id}>{label}</label><textarea id={id} value={value} {...props} aria-invalid={Boolean(error)} aria-describedby={`${id}-hint ${id}-error`} />{hint && <small id={`${id}-hint`} className="field-hint">{hint}</small>}{wordLimit && <small className="word-count">{words} / {wordLimit} words</small>}{error && <small id={`${id}-error`} className="field-error">{error}</small>}</div>;
}
