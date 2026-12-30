// Hands the browser a file to save.
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: filename }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// Rows to a CSV that opens cleanly in Excel. A cell starting with = + - or @ would run as a
// formula there, so it gets a leading apostrophe.
export function downloadCsv(filename, columns, rows) {
  const cell = (value) => {
    const text = value == null ? '' : String(value);
    const safe = typeof value !== 'number' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  const lines = [columns.map((c) => cell(c.label)), ...rows.map((row) => columns.map((c) => cell(c.value(row))))];
  downloadBlob(new Blob(['\ufeff' + lines.map((l) => l.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), filename);
}
