import { useState, useMemo } from 'react';
import { CHANGE_REQUEST_STATUS } from '../data/mockData';
import { usePermission } from '../contexts/PermissionContext';

function ApprovalPanel({ data, onApprove, onReject }) {
  const { currentRole, ROLES } = usePermission();
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const pendingRequests = useMemo(() => {
    return data.filter(
      (row) =>
        row.changeRequest && row.changeRequest.status === CHANGE_REQUEST_STATUS.PENDING,
    );
  }, [data]);

  const handledRequests = useMemo(() => {
    return data.filter(
      (row) =>
        row.changeRequest &&
        (row.changeRequest.status === CHANGE_REQUEST_STATUS.APPROVED ||
          row.changeRequest.status === CHANGE_REQUEST_STATUS.REJECTED),
    );
  }, [data]);

  if (currentRole !== ROLES.DISPATCHER) return null;

  const handleRejectClick = (booking) => {
    setRejectModal(booking);
    setRejectReason('');
  };

  const handleRejectSubmit = () => {
    if (rejectReason.trim() && rejectModal) {
      onReject(rejectModal.id, rejectReason.trim());
      setRejectModal(null);
      setRejectReason('');
    }
  };

  const formatDate = (isoStr) => {
    if (!isoStr) return '-';
    const d = new Date(isoStr);
    return d.toLocaleString('zh-CN');
  };

  const renderChangeRequest = (row) => {
    const cr = row.changeRequest;
    const changes = [];
    if (cr.changes.timeStart) {
      changes.push(
        <li key="ts">
          开始时间：<span className="old-value">{row.timeStart}</span> →{' '}
          <span className="new-value">{cr.changes.timeStart}</span>
        </li>,
      );
    }
    if (cr.changes.timeEnd) {
      changes.push(
        <li key="te">
          结束时间：<span className="old-value">{row.timeEnd}</span> →{' '}
          <span className="new-value">{cr.changes.timeEnd}</span>
        </li>,
      );
    }
    if (cr.changes.passengers !== null && cr.changes.passengers !== undefined) {
      changes.push(
        <li key="p">
          乘员数：<span className="old-value">{row.passengers} 人</span> →{' '}
          <span className="new-value">{cr.changes.passengers} 人</span>
        </li>,
      );
    }
    return changes;
  };

  return (
    <div className="approval-panel">
      <div className="approval-header">
        <h3>
          预约变更审批
          {pendingRequests.length > 0 && (
            <span className="pending-badge">{pendingRequests.length} 待处理</span>
          )}
        </h3>
      </div>

      {pendingRequests.length > 0 && (
        <div className="approval-section">
          <div className="section-title">待处理申请</div>
          <div className="approval-list">
            {pendingRequests.map((row) => (
              <div key={row.id} className="approval-card pending">
                <div className="card-header">
                  <div className="card-title">
                    <span className="driver-name">{row.driverName}</span>
                    <span className="booking-date">{row.date}</span>
                    <span className="booking-route">{row.route}</span>
                  </div>
                  <span className="status-badge pending">待审批</span>
                </div>

                <div className="card-body">
                  <div className="change-list">
                    <div className="change-label">申请变更内容：</div>
                    <ul>{renderChangeRequest(row)}</ul>
                  </div>

                  <div className="note-section">
                    <div className="change-label">变更原因：</div>
                    <p className="note-text">{row.changeRequest.changes.note || '-'}</p>
                  </div>

                  <div className="meta-info">
                    <span>申请人：{row.changeRequest.requestedByName}</span>
                    <span>申请时间：{formatDate(row.changeRequest.requestedAt)}</span>
                  </div>
                </div>

                <div className="card-actions">
                  <button
                    className="btn-approve"
                    onClick={() => onApprove(row.id)}
                  >
                    ✓ 同意
                  </button>
                  <button
                    className="btn-reject"
                    onClick={() => handleRejectClick(row)}
                  >
                    ✕ 驳回
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {handledRequests.length > 0 && (
        <div className="approval-section">
          <div className="section-title">已处理申请</div>
          <div className="approval-list">
            {handledRequests.map((row) => (
              <div
                key={row.id}
                className={`approval-card ${row.changeRequest.status}`}
              >
                <div className="card-header">
                  <div className="card-title">
                    <span className="driver-name">{row.driverName}</span>
                    <span className="booking-date">{row.date}</span>
                    <span className="booking-route">{row.route}</span>
                  </div>
                  <span
                    className={`status-badge ${row.changeRequest.status}`}
                  >
                    {row.changeRequest.status === CHANGE_REQUEST_STATUS.APPROVED
                      ? '已同意'
                      : '已驳回'}
                  </span>
                </div>

                <div className="card-body">
                  <div className="change-list">
                    <div className="change-label">变更内容：</div>
                    <ul>{renderChangeRequest(row)}</ul>
                  </div>

                  {row.changeRequest.rejectReason && (
                    <div className="reject-reason">
                      <div className="change-label">驳回原因：</div>
                      <p className="note-text">{row.changeRequest.rejectReason}</p>
                    </div>
                  )}

                  <div className="meta-info">
                    <span>处理人：{row.changeRequest.reviewedByName || '-'}</span>
                    <span>处理时间：{formatDate(row.changeRequest.reviewedAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {pendingRequests.length === 0 && handledRequests.length === 0 && (
        <div className="empty-approval">暂无变更申请</div>
      )}

      {rejectModal && (
        <div className="modal-overlay" onClick={() => setRejectModal(null)}>
          <div className="modal-content small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>驳回变更申请</h3>
              <button className="modal-close" onClick={() => setRejectModal(null)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <label>驳回原因 *</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="请填写驳回原因..."
                  rows={4}
                  required
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setRejectModal(null)}
                >
                  取消
                </button>
                <button
                  type="button"
                  className="btn-reject"
                  onClick={handleRejectSubmit}
                  disabled={!rejectReason.trim()}
                >
                  确认驳回
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ApprovalPanel;
