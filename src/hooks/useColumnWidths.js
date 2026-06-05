import { useState, useEffect, useCallback, useRef } from 'react';
import { COLUMNS } from '../data/mockData';

const STORAGE_KEY = 'vehicle-scheduler-col-widths';
const BACKUP_KEY = 'vehicle-scheduler-col-widths-backup';

function getDefaultWidths() {
  const widths = {};
  COLUMNS.forEach((col) => {
    widths[col.key] = col.width;
  });
  return widths;
}

function loadWidths() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const defaults = getDefaultWidths();
      Object.keys(defaults).forEach((k) => {
        if (!(k in parsed)) parsed[k] = defaults[k];
      });
      return parsed;
    }
  } catch (_e) {
    void _e;
  }
  return getDefaultWidths();
}

function saveWidths(widths) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(widths));
  } catch (_e) {
    void _e;
  }
}

function useColumnWidths() {
  const [widths, setWidths] = useState(loadWidths);
  const widthsRef = useRef(widths);

  useEffect(() => {
    widthsRef.current = widths;
  }, [widths]);

  useEffect(() => {
    saveWidths(widths);
  }, [widths]);

  const updateWidth = useCallback((key, newWidth) => {
    setWidths((prev) => {
      const clamped = Math.max(60, Math.min(500, newWidth));
      if (prev[key] === clamped) return prev;
      return { ...prev, [key]: clamped };
    });
  }, []);

  const backup = useCallback(() => {
    try {
      localStorage.setItem(BACKUP_KEY, JSON.stringify(widthsRef.current));
      return true;
    } catch (_e) {
      void _e;
      return false;
    }
  }, []);

  const restore = useCallback(() => {
    try {
      const raw = localStorage.getItem(BACKUP_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setWidths(parsed);
        return true;
      }
    } catch (_e) {
      void _e;
    }
    return false;
  }, []);

  const resetToDefault = useCallback(() => {
    setWidths(getDefaultWidths());
  }, []);

  const exportConfig = useCallback(() => {
    return JSON.stringify(widthsRef.current, null, 2);
  }, []);

  const importConfig = useCallback((jsonStr) => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (typeof parsed === 'object' && parsed !== null) {
        setWidths(parsed);
        return true;
      }
    } catch (_e) {
      void _e;
    }
    return false;
  }, []);

  return { widths, updateWidth, backup, restore, resetToDefault, exportConfig, importConfig };
}

export default useColumnWidths;
