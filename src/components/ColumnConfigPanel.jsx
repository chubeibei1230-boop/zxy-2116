import { useState } from 'react';

function ColumnConfigPanel({ widths, onBackup, onRestore, onReset, onExport, onImport }) {
  const [open, setOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [message, setMessage] = useState('');

  const showMessage = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 2500);
  };

  const handleBackup = () => {
    const ok = onBackup();
    showMessage(ok ? '列宽配置已备份' : '备份失败');
  };

  const handleRestore = () => {
    const ok = onRestore();
    showMessage(ok ? '列宽配置已恢复' : '无备份可恢复');
  };

  const handleReset = () => {
    onReset();
    showMessage('列宽已重置为默认');
  };

  const handleExport = () => {
    const json = onExport();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'column-widths-config.json';
    a.click();
    URL.revokeObjectURL(url);
    showMessage('配置已导出');
  };

  const handleImport = () => {
    if (!importText.trim()) {
      showMessage('请粘贴配置 JSON');
      return;
    }
    const ok = onImport(importText);
    if (ok) {
      showMessage('配置已导入');
      setImportText('');
    } else {
      showMessage('导入失败：格式无效');
    }
  };

  return (
    <div className="config-panel">
      <button className="config-toggle" onClick={() => setOpen(!open)}>
        列宽配置 {open ? '▲' : '▼'}
      </button>
      {open && (
        <div className="config-body">
          <div className="config-row">
            <button onClick={handleBackup}>备份列宽</button>
            <button onClick={handleRestore}>恢复备份</button>
            <button onClick={handleReset}>重置默认</button>
            <button onClick={handleExport}>导出配置</button>
          </div>
          <div className="config-row import-row">
            <textarea
              placeholder="粘贴列宽配置 JSON 进行导入..."
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={3}
            />
            <button onClick={handleImport}>导入配置</button>
          </div>
          {message && <div className="config-message">{message}</div>}
          <div className="config-preview">
            <strong>当前列宽：</strong>
            {Object.entries(widths).map(([k, v]) => (
              <span key={k} className="width-tag">
                {k}: {v}px
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ColumnConfigPanel;
