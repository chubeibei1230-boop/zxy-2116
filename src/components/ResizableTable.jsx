import { useCallback, useMemo } from 'react';
import { COLUMNS, MAX_ROUTE_LENGTH, CHANGE_REQUEST_STATUS } from '../data/mockData';
import { usePermission } from '../contexts/PermissionContext';
import EditableCell from './EditableCell';

function ResizableTable({ data, onDataChange, widths, onWidthUpdate, onChangeRequest }) {
  const { canEdit, canView, canEditRow, canViewWarning, currentRole, ROLES, currentDriverId } = usePermission();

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

  const getEffectiveStatus = useCallback((row) => {
    if (row.changeRequest) {
      if (row.changeRequest.status === CHANGE_REQUEST_STATUS.PENDING) {
        return { label: '待审批变更', type: 'pending' };
      }
      if (row.changeRequest.status === CHANGE_REQUEST_STATUS.REJECTED) {
        return { label: '已驳回变更', type: 'rejected' };
      }
      if (row.changeRequest.status === CHANGE_REQUEST_STATUS.APPROVED) {
        return { label: '已通过变更', type: 'approved' };
      }
    }
    return { label: row.status, type: 'normal' };
  }, []);

  const canRequestChange = useCallback(
    (row) => {
      if (currentRole !== ROLES.DRIVER) return false;
      if (row.driverId !== currentDriverId) return false;
      if (row.status === '已完成') return false;
      if (
        row.changeRequest &&
        row.changeRequest.status === CHANGE_REQUEST_STATUS.PENDING
      ) {
        return false;
      }
      return true;
    },
    [currentRole, ROLES, currentDriverId],
  );

  const visibleColumns = useMemo(() => {
    const cols = COLUMNS.filter((col) => canView(col.key));
    if (currentRole !== ROLES.FINANCE) {
      return cols;
    }
    return cols;
  }, [canView, currentRole, ROLES]);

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
            {currentRole !== ROLES.FINANCE && (
              <th className="action-th" style={{ width: 120, minWidth: 100 }}>
                <span className="th-text">操作</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => {
            const rowWarnings = allWarnings[row.id] || [];
            const rowEditable = canEditRow(row);
            const hasAnyWarning = rowWarnings.length > 0;
            const effectiveStatus = getEffectiveStatus(row);
            const rowClass = [
              hasAnyWarning ? 'row-warning' : '',
              effectiveStatus.type === 'pending' ? 'row-change-pending' : '',
              effectiveStatus.type === 'rejected' ? 'row-change-rejected' : '',
              effectiveStatus.type === 'approved' ? 'row-change-approved' : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <tr key={row.id} className={rowClass}>
                {visibleColumns.map((col) => {
                  const fieldWarnings = rowWarnings
                    .filter((w) => w.field === col.key)
                    .map((w) => w.msg);
                  const cellEditable = rowEditable && canEdit(col.key);

                  let cellValue = row[col.key];
                  let cellContent = null;

                  if (col.key === 'status' && currentRole !== ROLES.FINANCE) {
                    cellContent = (
                      <div className="status-cell">
                        <span className={`status-tag status-${effectiveStatus.type}`}>
                          {effectiveStatus.label}
                        </span>
                        {row.changeRequest && (
                          <span
                            className="change-info"
                            title={`变更原因：${row.changeRequest.changes.note || '无'}`}
                          >
                            ⓘ
                          </span>
                        )}
                      </div>
                    );
                  }

                  return (
                    <td key={col.key} style={{ width: widths[col.key] }}>
                      {cellContent || (
                        <EditableCell
                          value={cellValue}
                          editable={cellEditable}
                          type={getCellType(col.key)}
                          warnings={fieldWarnings}
                          onSave={(val) => handleCellSave(row.id, col.key, val)}
                        />
                      )}
                    </td>
                  );
                })}

                {currentRole !== ROLES.FINANCE && (
                  <td className="action-cell">
                    {canRequestChange(row) && (
                      <button
                        className="btn-change-request"
                        onClick={() => onChangeRequest(row)}
                      >
                        申请变更
                      </button>
                    )}
                    {currentRole === ROLES.DRIVER &&
                      row.changeRequest &&
                      row.changeRequest.status === CHANGE_REQUEST_STATUS.PENDING && (
                        <span className="badge-pending">审批中</span>
                      )}
                    {currentRole === ROLES.DRIVER &&
                      row.changeRequest &&
                      row.changeRequest.status === CHANGE_REQUEST_STATUS.REJECTED && (
                        <span
                          className="badge-rejected"
                          title={`驳回原因：${row.changeRequest.rejectReason}`}
                        >
                          已驳回
                        </span>
                      )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ResizableTable;
