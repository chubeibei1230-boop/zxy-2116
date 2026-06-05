import { useMemo } from 'react';
import { MAX_ROUTE_LENGTH, CHANGE_REQUEST_STATUS } from '../data/mockData';
import { usePermission } from '../contexts/PermissionContext';

function WarningPanel({ data }) {
  const { canViewWarning, currentRole, ROLES } = usePermission();

  const warnings = useMemo(() => {
    const list = [];
    data.forEach((row) => {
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
          list.push({
            type: 'conflict',
            level: 'error',
            rowId: row.id,
            msg: `${row.driverName} ${row.date} ${row.timeStart}-${row.timeEnd} 时段冲突`,
          });
        }
      }

      if (canViewWarning('expense')) {
        if (row.expense === '' || row.expense === 0 || row.expense === undefined) {
          list.push({
            type: 'expense',
            level: 'warn',
            rowId: row.id,
            msg: `${row.driverName} ${row.date} ${currentRole === ROLES.FINANCE ? '' : row.route + ' '}费用缺失`,
          });
        }
      }

      if (canViewWarning('route')) {
        if (row.route && row.route.length > MAX_ROUTE_LENGTH) {
          list.push({
            type: 'route',
            level: 'warn',
            rowId: row.id,
            msg: `${row.driverName} 路线文本过长（${row.route.length}字）`,
          });
        }
      }

      if (canViewWarning('changeRequest')) {
        if (
          row.changeRequest &&
          row.changeRequest.status === CHANGE_REQUEST_STATUS.PENDING
        ) {
          list.push({
            type: 'changeRequest',
            level: 'info',
            rowId: row.id,
            msg: `${row.driverName} ${row.date} 有变更申请待审批`,
          });
        }
        if (
          row.changeRequest &&
          row.changeRequest.status === CHANGE_REQUEST_STATUS.REJECTED
        ) {
          list.push({
            type: 'changeRejected',
            level: 'warn',
            rowId: row.id,
            msg: `${row.driverName} ${row.date} 变更申请已被驳回`,
          });
        }
      }
    });
    return list;
  }, [data, canViewWarning, currentRole, ROLES]);

  if (warnings.length === 0) {
    return (
      <div className="warning-panel ok">
        <span className="warning-icon">✓</span> 无警告
      </div>
    );
  }

  return (
    <div className="warning-panel">
      <div className="warning-header">
        <span className="warning-icon">⚠</span> 系统提示 ({warnings.length})
      </div>
      <ul className="warning-list">
        {warnings.map((w, i) => (
          <li key={`${w.rowId}-${w.type}-${i}`} className={`warning-item level-${w.level}`}>
            <span className={`warning-badge ${w.type}`}>
              {w.type === 'conflict'
                ? '冲突'
                : w.type === 'expense'
                  ? '费用'
                  : w.type === 'route'
                    ? '路线'
                    : w.type === 'changeRequest'
                      ? '待审批'
                      : '已驳回'}
            </span>
            {w.msg}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default WarningPanel;
