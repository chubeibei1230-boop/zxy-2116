import { useState, useEffect } from 'react';

function ChangeRequestModal({ booking, onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    timeStart: booking?.timeStart || '',
    timeEnd: booking?.timeEnd || '',
    passengers: booking?.passengers || '',
    note: '',
  });

  useEffect(() => {
    if (booking) {
      setFormData({
        timeStart: booking.timeStart || '',
        timeEnd: booking.timeEnd || '',
        passengers: booking.passengers || '',
        note: '',
      });
    }
  }, [booking]);

  if (!booking) return null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const changes = {};
    if (formData.timeStart !== booking.timeStart) {
      changes.timeStart = formData.timeStart;
    }
    if (formData.timeEnd !== booking.timeEnd) {
      changes.timeEnd = formData.timeEnd;
    }
    if (String(formData.passengers) !== String(booking.passengers)) {
      changes.passengers = parseInt(formData.passengers, 10);
    }
    changes.note = formData.note;

    onSubmit(changes);
  };

  const hasChanges =
    formData.timeStart !== booking.timeStart ||
    formData.timeEnd !== booking.timeEnd ||
    String(formData.passengers) !== String(booking.passengers) ||
    formData.note.trim() !== '';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>预约变更申请</h3>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          <div className="booking-info">
            <div className="info-row">
              <span className="info-label">日期：</span>
              <span className="info-value">{booking.date}</span>
            </div>
            <div className="info-row">
              <span className="info-label">路线：</span>
              <span className="info-value">{booking.route}</span>
            </div>
            <div className="info-row">
              <span className="info-label">当前状态：</span>
              <span className="info-value">{booking.status}</span>
            </div>
          </div>

          <div className="section-title">原始信息</div>
          <div className="original-info">
            <div className="info-row">
              <span className="info-label">开始时间：</span>
              <span className="info-value">{booking.timeStart}</span>
            </div>
            <div className="info-row">
              <span className="info-label">结束时间：</span>
              <span className="info-value">{booking.timeEnd}</span>
            </div>
            <div className="info-row">
              <span className="info-label">乘员数：</span>
              <span className="info-value">{booking.passengers} 人</span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="section-title">申请变更（留空表示不修改）</div>

            <div className="form-row">
              <label>开始时间</label>
              <input
                type="time"
                value={formData.timeStart}
                onChange={(e) => handleChange('timeStart', e.target.value)}
              />
            </div>

            <div className="form-row">
              <label>结束时间</label>
              <input
                type="time"
                value={formData.timeEnd}
                onChange={(e) => handleChange('timeEnd', e.target.value)}
              />
            </div>

            <div className="form-row">
              <label>乘员数</label>
              <input
                type="number"
                min="1"
                value={formData.passengers}
                onChange={(e) => handleChange('passengers', e.target.value)}
              />
            </div>

            <div className="form-row">
              <label>变更原因 *</label>
              <textarea
                value={formData.note}
                onChange={(e) => handleChange('note', e.target.value)}
                placeholder="请详细说明变更原因..."
                rows={3}
                required
              />
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={onClose}>
                取消
              </button>
              <button type="submit" className="btn-primary" disabled={!hasChanges}>
                提交申请
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ChangeRequestModal;
