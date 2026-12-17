// Reusable file chooser that displays the picked file or an existing saved file.
export default function FileChooser({ label = 'Choose PDF', fileName = '', size = 0, saved = false, onChange }) {
  return <div className="file-chooser"><label className="file-button">{label}<input type="file" accept="application/pdf,.pdf" onChange={onChange} /></label><span className="file-chooser-name" title={fileName}>{fileName ? `${fileName} · ${(size / 1024).toFixed(0)} KB${saved ? ' · saved' : ''}` : 'No PDF selected yet'}</span></div>;
}
