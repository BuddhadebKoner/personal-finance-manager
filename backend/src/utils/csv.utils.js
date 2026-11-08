function normalizeValue(value) {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export function escapeCsvValue(value) {
  const text = normalizeValue(value);
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(rows, columns) {
  const header = columns.map((c) => escapeCsvValue(c.header || c.key)).join(',');
  const lines = rows.map((row) =>
    columns.map((column) => escapeCsvValue(column.value ? column.value(row) : row[column.key])).join(',')
  );
  return ['\uFEFF' + header, ...lines].join('\r\n');
}

export function sendCsv(res, filename, rows, columns) {
  const csv = toCsv(rows, columns);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.status(200).send(csv);
}
