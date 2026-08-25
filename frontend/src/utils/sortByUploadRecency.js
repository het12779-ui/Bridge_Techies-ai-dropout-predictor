// sortByUploadRecency.js

function parseDDMMYY(str) {
  if (!str) return new Date(0);
  const parts = String(str).split("-");
  if (parts.length !== 3) return new Date(0);
  const [dd, mm, yy] = parts.map(Number);
  const fullYear = yy < 100 ? 2000 + yy : yy;
  return new Date(fullYear, mm - 1, dd);
}

function sortStudents(students) {
  return [...students].sort((a, b) => {
    const dateA = parseDDMMYY(a.uploadedAt || a.uploaded_at);
    const dateB = parseDDMMYY(b.uploadedAt || b.uploaded_at);
    const dateDiff = dateB - dateA;
    if (dateDiff !== 0) return dateDiff;
    
    const dpA = a.dropoutProbability ?? a.dropout_probability ?? a.dp_score ?? (a.latest_risk?.dp_score) ?? 0;
    const dpB = b.dropoutProbability ?? b.dropout_probability ?? b.dp_score ?? (b.latest_risk?.dp_score) ?? 0;
    return dpB - dpA;
  });
}

export { sortStudents, parseDDMMYY };
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { sortStudents, parseDDMMYY };
}
