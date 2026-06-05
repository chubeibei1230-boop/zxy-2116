import { usePermission } from '../contexts/PermissionContext';
import { BOOKING_EFFECTIVE_STATUS } from '../data/mockData';

function FilterBar({ filters, onFilterChange }) {
  const { currentRole, setCurrentRole, currentDriverId, setCurrentDriverId, ROLES, drivers } =
    usePermission();

  return (
    <div className="filter-bar">
      <div className="filter-group">
        <label>角色切换</label>
        <select value={currentRole} onChange={(e) => setCurrentRole(e.target.value)}>
          <option value={ROLES.DISPATCHER}>调度员</option>
          <option value={ROLES.DRIVER}>司机</option>
          <option value={ROLES.FINANCE}>财务人员</option>
        </select>
      </div>

      {currentRole === ROLES.DRIVER && (
        <div className="filter-group">
          <label>当前司机</label>
          <select value={currentDriverId} onChange={(e) => setCurrentDriverId(e.target.value)}>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="filter-group">
        <label>日期</label>
        <input
          type="date"
          value={filters.date}
          onChange={(e) => onFilterChange('date', e.target.value)}
        />
      </div>

      {currentRole !== ROLES.DRIVER && (
        <div className="filter-group">
          <label>司机</label>
          <select value={filters.driverId} onChange={(e) => onFilterChange('driverId', e.target.value)}>
            <option value="">全部</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {currentRole !== ROLES.FINANCE && currentRole !== ROLES.DRIVER && (
        <div className="filter-group">
          <label>路线</label>
          <input
            type="text"
            placeholder="搜索路线..."
            value={filters.route}
            onChange={(e) => onFilterChange('route', e.target.value)}
          />
        </div>
      )}

      {currentRole !== ROLES.FINANCE && (
        <div className="filter-group">
          <label>有效状态</label>
          <select
            value={filters.effectiveStatus || ''}
            onChange={(e) => onFilterChange('effectiveStatus', e.target.value)}
          >
            <option value="">全部</option>
            <option value={BOOKING_EFFECTIVE_STATUS.NORMAL}>正常预约</option>
            <option value={BOOKING_EFFECTIVE_STATUS.CHANGE_PENDING}>待审批变更</option>
            <option value={BOOKING_EFFECTIVE_STATUS.CHANGE_REJECTED}>已驳回变更</option>
          </select>
        </div>
      )}

      {currentRole !== ROLES.FINANCE && (
        <div className="filter-group">
          <label>原始状态</label>
          <select value={filters.status} onChange={(e) => onFilterChange('status', e.target.value)}>
            <option value="">全部</option>
            <option value="待确认">待确认</option>
            <option value="已确认">已确认</option>
            <option value="已完成">已完成</option>
          </select>
        </div>
      )}
    </div>
  );
}

export default FilterBar;
