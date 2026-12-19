// Lets visitors contact the portfolio owner without exposing the inbox.
import { useState } from 'react';
import { serverTimestamp } from 'firebase/database';
import { pushItem } from './db.js';
import { emptyMessage, messageRecord, validateMessage } from './messages.js';

export default function ContactForm() {
  const [draft, setDraft] = useState(emptyMessage);
  const [status, setStatus] = useState('');
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  function update(field, value) {
    setDraft(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: '' }));
    setStatus('');
  }
  async function submit(event) {
    event.preventDefault();
    const nextErrors = validateMessage(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { setStatus('Please check the highlighted fields.'); return; }
    if (sending) return;
    setSending(true);
    setStatus('Sending your message…');
    const result = await pushItem('messages', messageRecord(draft, serverTimestamp()));
    setSending(false);
    if (result.error) { setStatus('Your message could not be sent. Please try again later.'); return; }
    setDraft(emptyMessage);
    setStatus('Thanks — your message has been sent.');
  }
  return <section className="contact-section" id="contact" aria-labelledby="contact-title">
    <div className="contact-intro"><p className="contact-eyebrow">GET IN TOUCH</p><h2 id="contact-title">Let’s talk.</h2><p>Have a question, project idea, or just want to say hello? Send me a message.</p></div>
    <form className="contact-form" onSubmit={submit} noValidate>
      <div className="contact-fields">
        <div className="form-field"><label htmlFor="contact-name">Your name</label><input id="contact-name" autoComplete="name" maxLength="100" value={draft.name} onChange={event => update('name', event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} required />{errors.name && <small className="field-error" id="contact-name-error">{errors.name}</small>}</div>
        <div className="form-field"><label htmlFor="contact-email">Email address</label><input id="contact-email" type="email" autoComplete="email" maxLength="254" value={draft.email} onChange={event => update('email', event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} required />{errors.email && <small className="field-error" id="contact-email-error">{errors.email}</small>}</div>
      </div>
      <div className="form-field"><label htmlFor="contact-subject">Subject <span>(optional)</span></label><input id="contact-subject" maxLength="160" value={draft.subject} onChange={event => update('subject', event.target.value)} aria-invalid={Boolean(errors.subject)} />{errors.subject && <small className="field-error">{errors.subject}</small>}</div>
      <div className="form-field"><label htmlFor="contact-message">Your message</label><textarea id="contact-message" rows="5" maxLength="5000" value={draft.message} onChange={event => update('message', event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} required />{errors.message && <small className="field-error" id="contact-message-error">{errors.message}</small>}</div>
      <div className="contact-submit"><button type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button>{status && <p role="status" className={status.startsWith('Thanks') ? 'contact-success' : ''}>{status}</p>}</div>
    </form>
  </section>;
}
