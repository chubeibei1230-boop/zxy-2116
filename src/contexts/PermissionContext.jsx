/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useCallback } from 'react';
import { ROLES, DRIVERS } from '../data/mockData';

const PermissionContext = createContext(null);

function PermissionProvider({ children }) {
  const [currentRole, setCurrentRole] = useState(ROLES.DISPATCHER);
  const [currentDriverId, setCurrentDriverId] = useState('d1');

  const canEdit = useCallback(
    (field) => {
      if (currentRole === ROLES.DISPATCHER) return true;
      if (currentRole === ROLES.DRIVER) {
        return ['timeStart', 'timeEnd'].includes(field);
      }
      return false;
    },
    [currentRole],
  );

  const canView = useCallback(
    (field) => {
      if (currentRole === ROLES.FINANCE) {
        return ['date', 'driverName', 'expense', 'expenseNote'].includes(field);
      }
      return true;
    },
    [currentRole],
  );

  const canViewWarning = useCallback(
    (type) => {
      if (currentRole === ROLES.FINANCE) {
        return type === 'expense';
      }
      if (type === 'changeRequest' || type === 'changeRejected') {
        return currentRole === ROLES.DISPATCHER || currentRole === ROLES.DRIVER;
      }
      return true;
    },
    [currentRole],
  );

  const canViewApprovalPanel = currentRole === ROLES.DISPATCHER;

  const canEditRow = useCallback(
    (row) => {
      if (currentRole === ROLES.DISPATCHER) return true;
      if (currentRole === ROLES.DRIVER) {
        return row.driverId === currentDriverId;
      }
      return false;
    },
    [currentRole, currentDriverId],
  );

  const canExport = currentRole === ROLES.FINANCE || currentRole === ROLES.DISPATCHER;

  return (
    <PermissionContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        currentDriverId,
        setCurrentDriverId,
        canEdit,
        canView,
        canViewWarning,
        canEditRow,
        canExport,
        canViewApprovalPanel,
        ROLES,
        drivers: DRIVERS,
      }}
    >
      {children}
    </PermissionContext.Provider>
  );
}

function usePermission() {
  const ctx = useContext(PermissionContext);
  if (!ctx) throw new Error('usePermission must be used within PermissionProvider');
  return ctx;
}

export { PermissionProvider, usePermission, PermissionContext };
