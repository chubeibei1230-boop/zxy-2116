import { useCallback, useMemo } from 'react';
import { COLUMNS, MAX_ROUTE_LENGTH } from '../data/mockData';
import { usePermission } from '../contexts/PermissionContext';
import EditableCell from './EditableCell';

function ResizableTable({ data, onDataChange, widths, onWidthUpdate }) {
  const { canEdit, canView, canEditRow, canViewWarning } = usePermission();

  const allWarnings = useMemo(() => {
    const map = {};
    data.forEach((row) => {
      const warnings = [];

      if (canViewWarning('conflict')) {
        const conflicts = data.filter(
          (r) =>
            r.id !== row.id &&
            r.driverId === row.driverId &&
            r.date === row.date &&
            r.timeStart < row.timeEnd &&
            r.timeEnd > row.timeStart,
        );
        if (conflicts.length > 0) {
          warnings.push({
            field: 'timeStart',
            msg: `时段冲突：与 ${conflicts.map((c) => c.id.slice(-3)).join(', ')} 重叠`,
          });
          warnings.push({
            field: 'timeEnd',
            msg: `时段冲突：与 ${conflicts.map((c) => c.id.slice(-3)).join(', ')} 重叠`,
          });
        }
      }

      if (canViewWarning('expense')) {
        if (row.expense === '' || row.expense === 0 || row.expense === undefined) {
          warnings.push({
            field: 'expense',
            msg: '费用缺失',
          });
        }
      }

      if (canViewWarning('route')) {
        if (row.route && row.route.length > MAX_ROUTE_LENGTH) {
          warnings.push({
            field: 'route',
            msg: `路线文本过长（${row.route.length}/${MAX_ROUTE_LENGTH}）`,
          });
        }
      }

      map[row.id] = warnings;
    });
    return map;
  }, [data, canViewWarning]);

  const handleCellSave = useCallback(
    (rowId, field, value) => {
      onDataChange((prev) =>
        prev.map((r) => (r.id === rowId ? { ...r, [field]: value } : r)),
      );
    },
    [onDataChange],
  );

  const handleResize = useCallback(
    (e, colKey) => {
      e.preventDefault();
      const startX = e.clientX || (e.touches && e.touches[0].clientX);
      const startWidth = widths[colKey];

      const onMove = (ev) => {
        const clientX = ev.clientX || (ev.touches && ev.touches[0].clientX);
        const diff = clientX - startX;
        onWidthUpdate(colKey, startWidth + diff);
      };

      const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        document.removeEventListener('touchmove', onMove);
        document.removeEventListener('touchend', onUp);
      };

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
      document.addEventListener('touchmove', onMove);
      document.addEventListener('touchend', onUp);
    },
    [widths, onWidthUpdate],
  );

  const visibleColumns = COLUMNS.filter((col) => canView(col.key));

  const getCellType = (key) => {
    if (['timeStart', 'timeEnd'].includes(key)) return 'time';
    if (key === 'passengers') return 'passengers';
    if (key === 'expense') return 'expense';
    if (key === 'date') return 'date';
    return 'text';
  };

  if (data.length === 0) {
    return <div className="empty-state">暂无匹配数据</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {visibleColumns.map((col) => (
              <th key={col.key} style={{ width: widths[col.key], minWidth: 60 }}>
                <span className="th-text">{col.label}</span>
                <div
                  className="resize-handle"
                  onMouseDown={(e) => handleResize(e, col.key)}
                  onTouchStart={(e) => handleResize(e, col.key)}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => {
            const rowWarnings = allWarnings[row.id] || [];
            const rowEditable = canEditRow(row);
            const hasAnyWarning = rowWarnings.length > 0;

            return (
              <tr key={row.id} className={hasAnyWarning ? 'row-warning' : ''}>
                {visibleColumns.map((col) => {
                  const fieldWarnings = rowWarnings
                    .filter((w) => w.field === col.key)
                    .map((w) => w.msg);
                  const cellEditable = rowEditable && canEdit(col.key);

                  return (
                    <td key={col.key} style={{ width: widths[col.key] }}>
                      <EditableCell
                        value={row[col.key]}
                        editable={cellEditable}
                        type={getCellType(col.key)}
                        warnings={fieldWarnings}
                        onSave={(val) => handleCellSave(row.id, col.key, val)}
                      />
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ResizableTable;
