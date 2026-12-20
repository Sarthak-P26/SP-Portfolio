# About & Links capability inventory

## Profile

- Name and headline are required. Tagline has a 40-word limit. About paragraph, location, public email (validated when present), optional phone, open-to-work text and its visibility toggle are editable.
- Save validates and writes changed profile fields only. Loading, saving, success/error toasts and unsaved-change navigation and unload warnings are present.

## Images

- Profile photo supports choose, replace, preview and remove. Original and generated thumbnail are saved separately. Preview includes dimensions, size, name and format. Image validation limits files to 10 MB.
- Optional transparent hero cutout supports choose, replace, preview and remove, saved separately without a thumbnail. Processing and errors are displayed.

## Resume

- Choose PDF upload or HTTPS link to edit. Download filename has a profile-based default. PDF selection validates MIME, signature and 2 MB size.
- Save activates the selected source while retaining the other source. Saved PDF and link cards show active status and metadata. PDF supports preview and download; link supports preview. Both support make active and confirmed removal.
- Errors, busy state and unsaved-work warnings remain available.

## Social links

- Add and edit type, label, URL, optional custom icon, publication status and order. Supported types include GitHub, LinkedIn, X, Instagram, YouTube, LeetCode, Kaggle, HackerRank, Medium, Telegram, WhatsApp, Email, Website, Resume and Other.
- Known hosts infer type. Other requires a label. Email requires mailto, other URLs require HTTPS, and Resume requires a saved resume and allows only one link. Custom icons support preview, replace and remove, with SVG and raster validation and size limits.
- List shows icon, label, type, publication status and order. Move up/down, edit and confirmed delete are available. Editor supports save and cancel. Empty state and success/error feedback are present.

## Compatibility

Preserve existing profile, media and links paths and metadata, including separately stored images and resume. Public rendering and Firebase rules remain unchanged.
