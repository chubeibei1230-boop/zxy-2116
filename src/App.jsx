import { useState, useMemo, useCallback } from 'react';
import { PermissionProvider, usePermission } from './contexts/PermissionContext';
import {
  INITIAL_DATA,
  ROLES,
  CHANGE_REQUEST_STATUS,
  BOOKING_EFFECTIVE_STATUS,
} from './data/mockData';
import useColumnWidths from './hooks/useColumnWidths';
import FilterBar from './components/FilterBar';
import ResizableTable from './components/ResizableTable';
import WarningPanel from './components/WarningPanel';
import ColumnConfigPanel from './components/ColumnConfigPanel';
import ExportButton from './components/ExportButton';
import ChangeRequestModal from './components/ChangeRequestModal';
import ApprovalPanel from './components/ApprovalPanel';
import './App.css';

function AppContent() {
  const [data, setData] = useState(INITIAL_DATA);
  const [filters, setFilters] = useState({
    date: '',
    driverId: '',
    route: '',
    status: '',
    effectiveStatus: '',
  });
  const [changeModalBooking, setChangeModalBooking] = useState(null);
  const [showApprovalPanel, setShowApprovalPanel] = useState(false);
  const { widths, updateWidth, backup, restore, resetToDefault, exportConfig, importConfig } =
    useColumnWidths();
  const { currentRole, currentDriverId, canViewApprovalPanel, drivers } = usePermission();

  const handleFilterChange = useCallback((key, val) => {
    setFilters((prev) => ({ ...prev, [key]: val }));
  }, []);

  const getEffectiveStatus = useCallback((row) => {
    if (row.changeRequest) {
      if (row.changeRequest.status === CHANGE_REQUEST_STATUS.PENDING) {
        return BOOKING_EFFECTIVE_STATUS.CHANGE_PENDING;
      }
      if (row.changeRequest.status === CHANGE_REQUEST_STATUS.REJECTED) {
        return BOOKING_EFFECTIVE_STATUS.CHANGE_REJECTED;
      }
    }
    return BOOKING_EFFECTIVE_STATUS.NORMAL;
  }, []);

  const filteredData = useMemo(() => {
    return data.filter((row) => {
      if (currentRole === ROLES.DRIVER && row.driverId !== currentDriverId) return false;

      if (currentRole === ROLES.FINANCE && row.status !== '已完成') return false;

      if (filters.date && row.date !== filters.date) return false;
      if (filters.driverId && currentRole !== ROLES.DRIVER && row.driverId !== filters.driverId)
        return false;
      if (
        filters.route &&
        currentRole !== ROLES.FINANCE &&
        currentRole !== ROLES.DRIVER &&
        !row.route.includes(filters.route)
      )
        return false;
      if (filters.status && currentRole !== ROLES.FINANCE && row.status !== filters.status)
        return false;
      if (
        filters.effectiveStatus &&
        currentRole !== ROLES.FINANCE &&
        getEffectiveStatus(row) !== filters.effectiveStatus
      )
        return false;

      return true;
    });
  }, [data, filters, currentRole, currentDriverId, getEffectiveStatus]);

  const pendingChangeCount = useMemo(() => {
    return data.filter(
      (row) =>
        row.changeRequest && row.changeRequest.status === CHANGE_REQUEST_STATUS.PENDING,
    ).length;
  }, [data]);

  const handleChangeRequest = useCallback((booking) => {
    setChangeModalBooking(booking);
  }, []);

  const handleChangeRequestSubmit = useCallback(
    (changes) => {
      if (!changeModalBooking) return;

      const driverInfo = drivers.find((d) => d.id === currentDriverId);

      setData((prev) =>
        prev.map((row) => {
          if (row.id === changeModalBooking.id) {
            return {
              ...row,
              changeRequest: {
                id: `cr-${row.id}-${Date.now()}`,
                requestedAt: new Date().toISOString(),
                requestedBy: currentDriverId,
                requestedByName: driverInfo?.name || '未知司机',
                changes,
                status: CHANGE_REQUEST_STATUS.PENDING,
                reviewedAt: null,
                reviewedBy: null,
                reviewedByName: null,
                rejectReason: null,
              },
            };
          }
          return row;
        }),
      );
      setChangeModalBooking(null);
    },
    [changeModalBooking, currentDriverId, drivers],
  );

  const handleApprove = useCallback((bookingId) => {
    setData((prev) =>
      prev.map((row) => {
        if (row.id === bookingId && row.changeRequest) {
          const updatedRow = { ...row };
          const changes = row.changeRequest.changes;

          if (changes.timeStart) updatedRow.timeStart = changes.timeStart;
          if (changes.timeEnd) updatedRow.timeEnd = changes.timeEnd;
          if (changes.passengers !== null && changes.passengers !== undefined) {
            updatedRow.passengers = changes.passengers;
          }
          if (changes.note) {
            updatedRow.changeNote = changes.note;
          }

          updatedRow.changeRequest = {
            ...row.changeRequest,
            status: CHANGE_REQUEST_STATUS.APPROVED,
            reviewedAt: new Date().toISOString(),
            reviewedBy: 'dispatcher',
            reviewedByName: '调度员',
          };

          return updatedRow;
        }
        return row;
      }),
    );
  }, []);

  const handleReject = useCallback((bookingId, reason) => {
    setData((prev) =>
      prev.map((row) => {
        if (row.id === bookingId && row.changeRequest) {
          return {
            ...row,
            changeRequest: {
              ...row.changeRequest,
              status: CHANGE_REQUEST_STATUS.REJECTED,
              reviewedAt: new Date().toISOString(),
              reviewedBy: 'dispatcher',
              reviewedByName: '调度员',
              rejectReason: reason,
            },
          };
        }
        return row;
      }),
    );
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>接送车辆预约管理</h1>
        <div className="header-actions">
          {canViewApprovalPanel && (
            <button
              className={`approval-toggle-btn ${showApprovalPanel ? 'active' : ''}`}
              onClick={() => setShowApprovalPanel(!showApprovalPanel)}
            >
              变更审批
              {pendingChangeCount > 0 && (
                <span className="approval-badge">{pendingChangeCount}</span>
              )}
            </button>
          )}
          <ExportButton data={filteredData} />
        </div>
      </header>

      <FilterBar filters={filters} onFilterChange={handleFilterChange} />

      {showApprovalPanel && canViewApprovalPanel && (
        <ApprovalPanel
          data={data}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}

      <WarningPanel data={filteredData} />

      <ColumnConfigPanel
        widths={widths}
        onBackup={backup}
        onRestore={restore}
        onReset={resetToDefault}
        onExport={exportConfig}
        onImport={importConfig}
      />

      <ResizableTable
        data={filteredData}
        onDataChange={setData}
        widths={widths}
        onWidthUpdate={updateWidth}
        onChangeRequest={handleChangeRequest}
      />

      <ChangeRequestModal
        booking={changeModalBooking}
        onSubmit={handleChangeRequestSubmit}
        onClose={() => setChangeModalBooking(null)}
      />
    </div>
  );
}

function App() {
  return (
    <PermissionProvider>
      <AppContent />
    </PermissionProvider>
  );
}

export default App;
