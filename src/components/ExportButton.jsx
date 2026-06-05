import { useCallback } from 'react';
import { usePermission } from '../contexts/PermissionContext';

function ExportButton({ data }) {
  const { canExport, currentRole } = usePermission();

  const handleExport = useCallback(() => {
    let exportData = data;

    if (currentRole === 'finance') {
      exportData = data.map((r) => ({
        date: r.date,
        driverName: r.driverName,
        expense: r.expense,
        expenseNote: r.expenseNote,
      }));
    }

    const headers = Object.keys(exportData[0] || {});
    const csvRows = [
      headers.join(','),
      ...exportData.map((row) =>
        headers.map((h) => {
          const val = String(row[h] ?? '');
          return val.includes(',') || val.includes('"') ? `"${val.replace(/"/g, '""')}"` : val;
        }).join(','),
      ),
    ];
    const bom = '\uFEFF';
    const blob = new Blob([bom + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vehicle-schedule-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [data, currentRole]);

  if (!canExport) return null;

  return (
    <button className="export-btn" onClick={handleExport}>
      导出 CSV
    </button>
  );
}

export default ExportButton;
