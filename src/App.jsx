import { useState, useMemo, useCallback } from 'react';
import { PermissionProvider, usePermission } from './contexts/PermissionContext';
import { INITIAL_DATA, ROLES } from './data/mockData';
import useColumnWidths from './hooks/useColumnWidths';
import FilterBar from './components/FilterBar';
import ResizableTable from './components/ResizableTable';
import WarningPanel from './components/WarningPanel';
import ColumnConfigPanel from './components/ColumnConfigPanel';
import ExportButton from './components/ExportButton';
import './App.css';

function AppContent() {
  const [data, setData] = useState(INITIAL_DATA);
  const [filters, setFilters] = useState({ date: '', driverId: '', route: '', status: '' });
  const { widths, updateWidth, backup, restore, resetToDefault, exportConfig, importConfig } =
    useColumnWidths();
  const { currentRole, currentDriverId } = usePermission();

  const handleFilterChange = useCallback((key, val) => {
    setFilters((prev) => ({ ...prev, [key]: val }));
  }, []);

  const filteredData = useMemo(() => {
    return data.filter((row) => {
      if (currentRole === ROLES.DRIVER && row.driverId !== currentDriverId) return false;

      if (filters.date && row.date !== filters.date) return false;
      if (filters.driverId && currentRole !== ROLES.DRIVER && row.driverId !== filters.driverId) return false;
      if (filters.route && currentRole !== ROLES.FINANCE && currentRole !== ROLES.DRIVER && !row.route.includes(filters.route)) return false;
      if (filters.status && currentRole !== ROLES.FINANCE && row.status !== filters.status) return false;

      return true;
    });
  }, [data, filters, currentRole, currentDriverId]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>接送车辆预约管理</h1>
        <div className="header-actions">
          <ExportButton data={filteredData} />
        </div>
      </header>

      <FilterBar filters={filters} onFilterChange={handleFilterChange} />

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
