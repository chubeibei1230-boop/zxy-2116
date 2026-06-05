import { useMemo } from 'react';
import { MAX_ROUTE_LENGTH } from '../data/mockData';

function WarningPanel({ data }) {
  const warnings = useMemo(() => {
    const list = [];
    data.forEach((row) => {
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

      if (row.expense === '' || row.expense === 0 || row.expense === undefined) {
        list.push({
          type: 'expense',
          level: 'warn',
          rowId: row.id,
          msg: `${row.driverName} ${row.date} ${row.route} 费用缺失`,
        });
      }

      if (row.route && row.route.length > MAX_ROUTE_LENGTH) {
        list.push({
          type: 'route',
          level: 'warn',
          rowId: row.id,
          msg: `${row.driverName} 路线文本过长（${row.route.length}字）`,
        });
      }
    });
    return list;
  }, [data]);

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
              {w.type === 'conflict' ? '冲突' : w.type === 'expense' ? '费用' : '路线'}
            </span>
            {w.msg}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default WarningPanel;
