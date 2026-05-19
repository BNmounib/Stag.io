import React, { useEffect, useMemo, useState } from 'react';
import CompanySidebar from './CompanySidebar';
import CompanyTopbar from './CompanyTopbar';
import { useCompany } from '../context/CompanyContext';
import {
  getNotifications,
  markNotificationRead as apiMarkRead,
  deleteNotification as apiDelete,
  deleteAllNotifications as apiDeleteAll,
  markAllNotificationsRead as apiMarkAllRead,
  signAgreement
} from '../api/company';
import './company.css';
import EmptyState from '../shared/EmptyState';
import LoadingBlock from '../shared/LoadingBlock';
import ConventionPreview from '../shared/ConventionPreview';
import SignatureModal from '../shared/SignatureModal';

const formatNotificationDate = (dateValue) => {
  if (!dateValue) return 'Date not specified';

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return String(dateValue);

  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const normalizeStatus = (status) => String(status || '').trim().toLowerCase();

const getActionLabel = (action) => {
  if (!action) return 'Open';

  if (action === 'preview_agreement') return 'Review Agreement';
  if (action === 'download_pdf') return 'Review Agreement';
  if (action === 'sign_agreement' || action === 'company_sign_agreement') {
    return 'Sign Agreement';
  }

  return action
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const buildNotificationActions = (item) => {
  const data = item?.data || {};
  const rawActions = data.actions || (data.action ? [data.action] : []);
  const status = normalizeStatus(data.status);
  const title = String(item?.title || '').toLowerCase();
  const type = String(item?.type || '').toLowerCase();

  let actions = rawActions.map((action) =>
    action === 'download_pdf' ? 'preview_agreement' : action
  );

  const isCompletedLike =
    status === 'completed' ||
    status === 'company_signed' ||
    status === 'fully_signed' ||
    status === 'signed' ||
    title.includes('completed') ||
    type.includes('completed') ||
    data.company_signed === true ||
    data.signed_by_company === true ||
    !!data.company_signed_at ||
    !!data.company_signature;

  if (isCompletedLike) {
    actions = actions.filter(
      (action) => action !== 'sign_agreement' && action !== 'company_sign_agreement'
    );

    if (!actions.includes('preview_agreement')) {
      actions.unshift('preview_agreement');
    }
  }

  const isWaitingForCompanySignature =
    status === 'validated' ||
    status === 'admin_validated' ||
    status === 'pending_company_signature';

  if (isWaitingForCompanySignature && !isCompletedLike) {
    if (!actions.includes('sign_agreement') && !actions.includes('company_sign_agreement')) {
      actions.push('sign_agreement');
    }
  }

  return [...new Set(actions)];
};

export default function CompanyNotifications() {
  const { refreshStats, refreshNotificationsCount } = useCompany();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showSignature, setShowSignature] = useState(false);

  const fetchNotificationsData = async () => {
    try {
      const data = await getNotifications();
      const list = Array.isArray(data) ? data : [];
      setNotifications(list);

      const hasUnread = list.some((n) => !n.read_status);
      if (hasUnread) {
        try {
          await apiMarkAllRead();
          setNotifications(list.map((n) => ({ ...n, read_status: true })));
        } catch (apiErr) {
          console.error("Failed to mark notifications read silently", apiErr);
        }
      }
      refreshNotificationsCount();
      window.dispatchEvent(new CustomEvent('stagio:notificationsUpdated'));
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotificationsData();
  }, []);

  const items = useMemo(() => {
    return notifications.filter((item) => {
      if (filter === 'unread') return !item.read_status;
      if (filter === 'read') return !!item.read_status;
      return true;
    });
  }, [notifications, filter]);

  const handleMarkRead = async (id) => {
    try {
      await apiMarkRead(id);
      fetchNotificationsData();
      refreshStats();
      refreshNotificationsCount();
    } catch (error) {
      console.error('Failed to mark notification as read', error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiMarkAllRead();
      fetchNotificationsData();
      refreshStats();
      refreshNotificationsCount();
    } catch (error) {
      console.error('Failed to mark all as read', error);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this notification?');
    if (!confirmed) return;

    try {
      await apiDelete(id);
      fetchNotificationsData();
      refreshStats();
      refreshNotificationsCount();
    } catch (error) {
      console.error('Failed to delete notification', error);
    }
  };
  const handleDeleteAll = async () => {
    if (!notifications.length) return;

    const confirmed = window.confirm(
      'Are you sure you want to delete all notifications? This action cannot be undone.'
    );
    if (!confirmed) return;

    try {
      await apiDeleteAll();
      setNotifications([]);
      setSelectedNotification(null);
      setShowPreview(false);
      setShowSignature(false);
      refreshStats();
      refreshNotificationsCount();
    } catch (error) {
      console.error('Failed to delete all notifications', error);
      alert('Failed to delete all notifications.');
    }
  };

  const handleAction = (item, action) => {
    setSelectedNotification(item);

    if (action === 'preview_agreement' || action === 'download_pdf') {
      setShowPreview(true);
      return;
    }

    if (action === 'sign_agreement' || action === 'company_sign_agreement') {
      setShowSignature(true);
      return;
    }

    if (action === 'view_candidate') {
      alert('Redirecting to candidates...');
    }
  };

  const handleSign = async (signature) => {
    if (!selectedNotification || !selectedNotification.data?.agreement_id) return;

    try {
      await signAgreement(selectedNotification.data.agreement_id, { signature });
      alert('Agreement signed successfully by the company!');
      setShowSignature(false);
      setSelectedNotification(null);
      fetchNotificationsData();
      refreshStats();
      refreshNotificationsCount();
    } catch (error) {
      alert(
        'Failed to sign agreement: ' +
          (error.response?.data?.message || 'Unknown error')
      );
    }
  };

  if (loading) {
    return (
      <div className="company-page">
        <CompanySidebar />
        <main className="company-main">
          <CompanyTopbar />
          <LoadingBlock label="Loading notifications..." />
        </main>
      </div>
    );
  }

  return (
    <div className="company-page">
      <CompanySidebar />

      <main className="company-main">
        <CompanyTopbar />

        <div className="company-notifications-header">
          <div>
            <h1 className="company-section-title">Notifications</h1>
            <p className="company-section-subtitle">
              Stay updated on your recruitment activities
            </p>
          </div>

          <div className="company-notifications-header-actions">
            <button
              type="button"
              className="company-btn-danger"
              onClick={handleDeleteAll}
              disabled={!notifications.length}
            >
              Delete all
            </button>

            <button
              type="button"
              className="company-btn-light"
              onClick={handleMarkAllRead}
            >
              Mark all as read
            </button>
          </div>
        </div>

        <div className="company-filters company-notifications-filters">
          {['all', 'unread', 'read'].map((item) => (
            <button
              key={item}
              type="button"
              className={`company-filter-btn ${filter === item ? 'active' : ''}`}
              onClick={() => setFilter(item)}
            >
              {item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        <div className="company-list">
          {items.length ? (
            items.map((item) => {
              const data = item.data || {};
              const isUnread = !item.read_status;
              const actions = buildNotificationActions(item);

              return (
                <article
                  className={`company-row-card company-notification-item company-notification-card ${
                    isUnread ? 'company-unread' : ''
                  }`}
                  key={item.id}
                >
                  <div className="company-notification-layout">
                    <div className="company-notification-content">
                      <div className="company-notification-title-row">
                        <h3>{item.title || 'Notification'}</h3>
                        {isUnread ? <div className="company-notification-dot" /> : null}
                      </div>

                      <p className="company-notification-message">{item.message}</p>

                      {(data.student_name ||
                        data.offer_title ||
                        data.agreement_number ||
                        data.validation_date ||
                        data.status) && (
                        <div className="company-notification-details">
                          {data.student_name && (
                            <div className="company-notification-detail">
                              <span className="company-notification-detail-label">
                                Student
                              </span>
                              <span className="company-notification-detail-value">
                                {data.student_name}
                              </span>
                            </div>
                          )}

                          {data.offer_title && (
                            <div className="company-notification-detail">
                              <span className="company-notification-detail-label">
                                Offer
                              </span>
                              <span className="company-notification-detail-value">
                                {data.offer_title}
                              </span>
                            </div>
                          )}

                          {data.agreement_number && (
                            <div className="company-notification-detail">
                              <span className="company-notification-detail-label">
                                Agreement #
                              </span>
                              <span className="company-notification-detail-value">
                                {data.agreement_number}
                              </span>
                            </div>
                          )}

                          {data.validation_date && (
                            <div className="company-notification-detail">
                              <span className="company-notification-detail-label">
                                Validated on
                              </span>
                              <span className="company-notification-detail-value">
                                {new Date(data.validation_date).toLocaleDateString()}
                              </span>
                            </div>
                          )}

                          {data.status && (
                            <div className="company-notification-detail">
                              <span className="company-notification-detail-label">
                                Status
                              </span>
                              <span className="company-notification-detail-value">
                                {data.status}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="company-notification-footer">
                      <div className="company-notification-date">
                        {formatNotificationDate(item.created_at)}
                      </div>

                      <div className="company-notification-actions">
                        {actions.map((action) => (
                          <button
                            key={action}
                            type="button"
                            className="company-btn"
                            onClick={() => handleAction(item, action)}
                          >
                            {getActionLabel(action)}
                          </button>
                        ))}

                        {isUnread ? (
                          <button
                            type="button"
                            className="company-btn-light"
                            onClick={() => handleMarkRead(item.id)}
                          >
                            Mark read
                          </button>
                        ) : null}

                        <button
                          type="button"
                          className="company-btn-danger"
                          onClick={() => handleDelete(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <EmptyState
              title="No notifications here"
              description="Everything is up to date."
            />
          )}
        </div>

        {showPreview && selectedNotification && (
          <ConventionPreview
            request={{
              id: selectedNotification.data?.agreement_id,
              studentName: selectedNotification.data?.student_name || 'Student',
              companyName: selectedNotification.data?.company_name || 'Company',
              offerTitle: selectedNotification.data?.offer_title || 'Internship'
            }}
            onClose={() => setShowPreview(false)}
          />
        )}

        {showSignature && selectedNotification && (
          <SignatureModal
            title="Company Signature"
            subtitle="Please sign the internship agreement on behalf of the company"
            onClose={() => setShowSignature(false)}
            onSave={handleSign}
            role="company"
          />
        )}
      </main>
    </div>
  );
}