import { useState, useRef, useEffect, useCallback } from 'react';

function EditableCell({ value, onSave, editable, type, warnings = [] }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef(null);

  const startEditing = useCallback(() => {
    setDraft(value);
    setEditing(true);
  }, [value]);

  useEffect(() => {
    if (!editing) {
      setDraft(value);
    }
  }, [value, editing]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  if (!editable) {
    return (
      <span className={`cell-display ${warnings.length > 0 ? 'cell-has-warning' : ''}`}>
        {type === 'expense' && value !== '' ? `¥${value}` : value || '—'}
        {warnings.length > 0 && <span className="warning-dot" title={warnings.join('\n')} />}
      </span>
    );
  }

  if (!editing) {
    return (
      <span
        className={`cell-display editable ${warnings.length > 0 ? 'cell-has-warning' : ''}`}
        onClick={startEditing}
        title="点击编辑"
      >
        {type === 'expense' && value !== '' ? `¥${value}` : value || '—'}
        {warnings.length > 0 && <span className="warning-dot" title={warnings.join('\n')} />}
      </span>
    );
  }

  const handleSave = () => {
    let saveValue = draft;
    if (type === 'passengers') {
      saveValue = parseInt(draft, 10);
      if (isNaN(saveValue) || saveValue < 0) saveValue = 0;
    }
    if (type === 'expense') {
      saveValue = draft === '' ? '' : parseFloat(draft);
      if (draft !== '' && isNaN(saveValue)) saveValue = value;
    }
    onSave(saveValue);
    setEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    }
    if (e.key === 'Escape') {
      setDraft(value);
      setEditing(false);
    }
  };

  const inputType = type === 'passengers' || type === 'expense' ? 'number' : 'text';

  return (
    <input
      ref={inputRef}
      className="cell-input"
      type={inputType}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={handleSave}
      onKeyDown={handleKeyDown}
      min={type === 'passengers' ? 0 : undefined}
      step={type === 'expense' ? '0.01' : undefined}
    />
  );
}

export default EditableCell;
