import React, { useEffect, useMemo, useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import './Layout.css';
import './Notification.css';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  signAgreement,
  deleteNotification,
  deleteAllNotifications
} from '../api/student';
import EmptyState from '../shared/EmptyState';
import LoadingBlock from '../shared/LoadingBlock';
import ConventionPreview from '../shared/ConventionPreview';
import SignatureModal from '../shared/SignatureModal';

const InterviewModal = ({ data, onClose }) => {
  if (!data) return null;

  const details = {
    company: data.company_name || 'Not specified',
    offer: data.offer_title || 'Not specified',
    date: data.interview_date || data.date || data.interviewDate || '',
    time: data.interview_time || data.time || data.interviewTime || '',
    type: data.interview_type || data.type || data.mode || '',
    location: data.interview_location || data.location || '',
    link: data.interview_link || data.meeting_link || data.link || '',
    description: data.interview_description || data.interview_message || data.description || data.message || ''
  };

  const isOnline = String(details.type).toLowerCase() === 'online';

  // Check if we have any valid interview details
  const hasDetails = details.date || details.time || details.type || details.location || details.link || details.description;

  return (
    <div className="interview-modal-backdrop">
      <div className="interview-modal-card">
        <div className="interview-modal-header">
          <div>
            <h2 className="interview-modal-title">Interview Details</h2>
            <p className="interview-modal-subtitle">
              Full information about your scheduled interview.
            </p>
          </div>

          <button
            type="button"
            className="interview-modal-close-x"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="interview-modal-body">
          <div className="interview-field-card interview-highlight-green">
            <span className="interview-field-label">Company</span>
            <div className="interview-field-value" style={{ fontSize: 16 }}>
              {details.company}
            </div>
          </div>

          <div className="interview-field-card">
            <span className="interview-field-label">Offer / Position</span>
            <div className="interview-field-value">
              {details.offer}
            </div>
          </div>

          {!hasDetails ? (
            <div style={{ padding: '16px 0', color: '#64748b', fontStyle: 'italic', textAlign: 'center' }}>
              No interview details provided yet.
            </div>
          ) : (
            <>
              <div className="interview-details-grid">
                {details.type && (
                  <div className="interview-field-card">
                    <span className="interview-field-label">Mode</span>
                    <div className="interview-field-value" style={{ textTransform: 'capitalize' }}>
                      {isOnline ? 'Online' : 'On-site'}
                    </div>
                  </div>
                )}

                {(details.date || details.time) && (
                  <div className="interview-field-card">
                    <span className="interview-field-label">Date & Time</span>
                    <div className="interview-field-value">
                      {details.date || 'Date not specified'}{details.time ? ` at ${details.time}` : ''}
                    </div>
                  </div>
                )}
              </div>

              {isOnline && details.link && (
                <div className="interview-field-card">
                  <span className="interview-field-label">Meeting Link</span>
                  <div style={{ marginTop: 8 }}>
                    <a
                      href={details.link.startsWith('http') ? details.link : `https://${details.link}`}
                      target="_blank"
                      rel="noreferrer"
                      className="interview-link-button"
                    >
                      Join Meeting
                    </a>
                  </div>
                </div>
              )}

              {!isOnline && details.location && (
                <div className="interview-field-card">
                  <span className="interview-field-label">Location</span>
                  <div className="interview-field-value">{details.location}</div>
                </div>
              )}

              {details.description && (
                <div className="interview-message-card">
                  <span className="interview-field-label" style={{ color: 'inherit', opacity: 0.8, marginBottom: 8 }}>Message from Company</span>
                  <p>"{details.description}"</p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="interview-modal-footer">
          <button
            type="button"
            className="interview-btn-close"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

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

const getNotificationIcon = (type) => {
  if (type === 'admin_validated') return '✅';
  if (type === 'sign_agreement') return '✍️';
  if (type === 'application_rejected') return '⚠️';
  if (type === 'application_accepted') return '🎉';
  if (type === 'interview_scheduled') return '📅';

  return '🔔';
};

const getNotificationTypeLabel = (type) => {
  if (!type) return 'Notification';

  return type
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getActionLabel = (action) => {
  if (!action) return 'Open';

  return action
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export default function Notification() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showSignature, setShowSignature] = useState(false);
  const [showInterview, setShowInterview] = useState(false);

  const fetchNotifications = async () => {
    try {
      const data = await getNotifications();
      const list = Array.isArray(data) ? data : [];
      setNotifications(list);

      const hasUnread = list.some((n) => !n.read_status);
      if (hasUnread) {
        try {
          await markAllNotificationsRead();
          setNotifications(list.map((n) => ({ ...n, read_status: true })));
        } catch (apiErr) {
          console.error("Failed to mark notifications as read silently", apiErr);
        }
      }
      window.dispatchEvent(new CustomEvent('stagio:notificationsUpdated'));
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const visibleNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (filter === 'unread') return !item.read_status;
      if (filter === 'read') return !!item.read_status;

      return true;
    });
  }, [notifications, filter]);

  const unreadCount = useMemo(() => {
    return notifications.filter((item) => !item.read_status).length;
  }, [notifications]);

  const applicationAlertsCount = useMemo(() => {
    return notifications.filter((item) => {
      return (
        item.type === 'application_accepted' ||
        item.type === 'application_rejected' ||
        item.type === 'admin_validated' ||
        item.type === 'sign_agreement'
      );
    }).length;
  }, [notifications]);

  const markAllAsRead = async () => {
    try {
      await markAllNotificationsRead();
      fetchNotifications();
    } catch (error) {
      console.error('Failed to mark all as read', error);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      fetchNotifications();
    } catch (error) {
      console.error('Failed to mark read', error);
    }
  };

  const handleDeleteNotification = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this notification?');

    if (!confirmed) return;

    try {
      await deleteNotification(id);

      setNotifications((current) => {
        return current.filter((item) => item.id !== id);
      });
      window.dispatchEvent(new CustomEvent('stagio:notificationsUpdated'));
    } catch (error) {
      console.error('Failed to delete notification', error);
      alert('Failed to delete notification.');
    }
  };

  const handleDeleteAllNotifications = async () => {
    if (!notifications.length) return;

    const confirmed = window.confirm(
      'Are you sure you want to delete all notifications? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      await deleteAllNotifications();
      setNotifications([]);
      setSelectedNotification(null);
      setShowPreview(false);
      setShowSignature(false);
      setShowInterview(false);
      window.dispatchEvent(new CustomEvent('stagio:notificationsUpdated'));
    } catch (error) {
      console.error('Failed to delete all notifications', error);
      alert('Failed to delete all notifications.');
    }
  };

  const handleAction = (item, action) => {
    setSelectedNotification(item);

    if (action === 'preview_agreement') {
      setShowPreview(true);
      return;
    }

    if (action === 'sign_agreement') {
      setShowSignature(true);
      return;
    }

    if (action === 'view_interview') {
      setShowInterview(true);
    }
  };

  const handleSign = async (signature) => {
    if (!selectedNotification || !selectedNotification.data?.agreement_id) return;

    try {
      await signAgreement(selectedNotification.data.agreement_id, { signature });
      alert('Agreement signed successfully!');
      setShowSignature(false);
      handleMarkRead(selectedNotification.id);
    } catch (error) {
      alert(
        'Failed to sign agreement: ' +
          (error.response?.data?.message || 'Unknown error')
      );
    }
  };

  return (
    <div className="sp-page">
      <Sidebar />

      <main className="sp-main notification-main-content">
        <Topbar />

        <div className="notif-header">
          <div className="sp-title">
            <h1>Notifications</h1>
            <p>Stay updated with your latest internship activity.</p>
          </div>

          <div className="notif-header-actions">
            <button
              type="button"
              className="sp-btn-danger notif-delete-all-btn"
              onClick={handleDeleteAllNotifications}
              disabled={!notifications.length}
            >
              Delete all
            </button>

            <button
              type="button"
              className="sp-btn-secondary"
              onClick={markAllAsRead}
              disabled={!notifications.length}
            >
              Mark all as read
            </button>
          </div>
        </div>

        <div className="notif-summary-row">
          <div className="sp-card notif-summary-card">
            <strong>{notifications.length}</strong>
            <span>Total updates</span>
          </div>

          <div className="sp-card notif-summary-card">
            <strong>{unreadCount}</strong>
            <span>Unread</span>
          </div>

          <div className="sp-card notif-summary-card">
            <strong>{applicationAlertsCount}</strong>
            <span>Application alerts</span>
          </div>
        </div>

        <div className="notif-filters">
          {['all', 'unread', 'read'].map((item) => (
            <button
              key={item}
              type="button"
              className={`app-filter-btn ${filter === item ? 'active' : ''}`}
              onClick={() => setFilter(item)}
            >
              {item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingBlock label="Loading notifications..." />
        ) : (
          <div className="notif-list">
            {visibleNotifications.length ? (
              visibleNotifications.map((item) => {
                const data = item.data || {};
                const isUnread = !item.read_status;
                const actions = data.actions || (data.action ? [data.action] : []);

                return (
                  <article
                    className={`sp-card sp-hover notif-card ${isUnread ? 'unread' : ''}`}
                    key={item.id}
                  >
                    <div className="notif-icon">
                      {getNotificationIcon(item.type)}
                    </div>

                    <div className="notif-body">
                      <div className="notif-title-row">
                        <h3>{item.title}</h3>
                        <span className="notif-category">
                          {getNotificationTypeLabel(item.type)}
                        </span>
                      </div>

                      <p className="notif-message">{item.message}</p>

                      {(data.company_name ||
                        data.offer_title ||
                        data.status ||
                        data.next_step) && (
                        <div className="notif-meta-details">
                          {data.company_name && (
                            <div className="notif-meta-item">
                              <span className="notif-meta-label">Company</span>
                              <span className="notif-meta-value">
                                {data.company_name}
                              </span>
                            </div>
                          )}

                          {data.offer_title && (
                            <div className="notif-meta-item">
                              <span className="notif-meta-label">Offer</span>
                              <span className="notif-meta-value">
                                {data.offer_title}
                              </span>
                            </div>
                          )}

                          {data.status && (
                            <div className="notif-meta-item">
                              <span className="notif-meta-label">Status</span>
                              <span className="notif-meta-value">
                                {data.status}
                              </span>
                            </div>
                          )}

                          {data.next_step && (
                            <div className="notif-next-step">
                              <span className="notif-meta-label">Next Step</span>
                              <span className="notif-next-step-value">
                                {data.next_step}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="notif-footer">
                        <span className="notif-date">
                          {formatNotificationDate(item.created_at)}
                        </span>

                        <div className="notif-actions">
                          {actions.map((action) => (
                            <button
                              key={action}
                              type="button"
                              className="sp-btn-primary notif-action-btn"
                              onClick={() => handleAction(item, action)}
                            >
                              {getActionLabel(action)}
                            </button>
                          ))}

                          {isUnread && (
                            <button
                              type="button"
                              className="sp-btn-secondary notif-read-btn"
                              onClick={() => handleMarkRead(item.id)}
                            >
                              Mark read
                            </button>
                          )}

                          <button
                            type="button"
                            className="notif-delete-btn"
                            onClick={() => handleDeleteNotification(item.id)}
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
                title="No notifications in this view"
                description="You are all caught up for now."
              />
            )}
          </div>
        )}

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
            title="Student Signature"
            subtitle="Please sign the internship agreement electronically"
            onClose={() => setShowSignature(false)}
            onSave={handleSign}
            role="student"
          />
        )}

        {showInterview && selectedNotification && (
          <InterviewModal
            data={selectedNotification.data}
            onClose={() => setShowInterview(false)}
          />
        )}
      </main>
    </div>
  );
}