// Clipboard access can be unavailable or denied on plain HTTP.
export async function copyText(value, environment = globalThis) {
  const text = String(value ?? '');
  try {
    if (environment.navigator?.clipboard?.writeText) {
      await environment.navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* Try the selection-based fallback. */ }
  let field;
  const document = environment.document;
  const previousFocus = document?.activeElement;
  try {
    field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    return Boolean(document.execCommand?.('copy'));
  } catch { return false; }
  finally {
    try { field?.remove(); previousFocus?.focus?.({ preventScroll: true }); } catch { /* Focus may have moved. */ }
  }
}

export function offerSelectableText(value, label) {
  try { globalThis.prompt?.(label, String(value ?? '')); } catch { /* Prompt may be blocked. */ }
}
