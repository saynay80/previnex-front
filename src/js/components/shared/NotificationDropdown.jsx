import React, { useEffect, useState, useRef } from 'react';
import { useNotification } from '@/contexts/NotificationContext';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import { generateName } from '../../utils/notifications';
import apiService from '@/services/apiService';
import Image from '@/components/images/Image';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@/../assets/css/components/notify.css';

const NotificationDropdown = ({ onClose }) => {
  const { deleteNotification, notifications, clearNotifications } = useNotification();
  const [texts, setTexts] = useState({});
  const dropdownRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const URI = '/notifications';
  const [readNotifications, setReadNotifications] = useState([]);
  const [isShowingRead, setIsShowingRead] = useState(false);
  const [languageId, setLanguageId] = useState(null);

  function formatDate(ISOdate) {
    const date = new Date(ISOdate);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12 || 12;
    hours = String(hours).padStart(2, '0');
    return `${day}/${month}/${year} - ${hours}:${minutes} ${ampm}`;
  }

  const toggleNotificationView = async () => {
    if (!isShowingRead) {
      setIsLoading(true);
      setIsShowingRead(true);
      try {
        const response = await apiService.get(`${URI}/read`);
        const { data } = response;

        const formatted = data.map((item) => ({
          id: item.id ?? 0,
          title: generateName(item.publication, item.user, item.type, languageId) ?? '-',
          date: item.created_at ? formatDate(item.created_at) : '',
          sale_method_id: item.publication?.sale_method_id ? parseInt(item.publication.sale_method_id) : 0,
        }));

        setReadNotifications(formatted);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsShowingRead(false);
    }
  };

  const markAllAsRead = async () => {
    try {
      await apiService.patch(`${URI}/mark-as-read`);
      clearNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const markAsRead = async (id) => {
    try {
      deleteNotification(id);
      await apiService.patch(`${URI}/mark-one-as-read/${id}`);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    (async () => {
      const langId = await useModuleTranslations();
      setLanguageId(langId);
      const notificationText = await loadModuleJson('notifications', langId);
      setTexts(notificationText.notifications || {});
    })();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsShowingRead(false);
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  if (!texts.title) return null;

  const renderNotificationList = (list) => (
    <ul className="list-unstyled mb-0">
      {list.map((notification, index) => {
        const methodId = notification.sale_method_id ?? notification.publication?.sale_method_id ?? 0;
        return (
          <li key={index} className="notification-card d-flex gap-3 align-items-center">
            <Image
              imageName={
                methodId === 1
                  ? 'walmart.png'
                  : methodId === 2
                  ? 'coppel.png'
                  : methodId === 3
                  ? 'mercadolibre.png'
                  : 'ufo.svg'
              }
              width="20"
              height="20"
              simple
              className="notification-icon"
            />
            <div>
              <p className="notification-title">{notification.title}</p>
              <p className="notification-date">
                <i className="bi bi-clock"></i>
                {notification.date}
              </p>
            </div>
            <button type="button" className="btn btn-link" onClick={() => markAsRead(notification.id)}>
              <i className="bi bi-eye-slash fs-4"></i>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div
      ref={dropdownRef}
      className="dropdown-menu show shadow position-absolute card"
      style={{ minWidth: '500px', marginTop: '35px', right: '-140px', zIndex: 999, padding: '10px 0' }}>
      <div className="d-flex justify-content-between align-items-center px-3 pb-2 border-bottom">
        <h6 className="fw-bold mb-0">{texts.title}</h6>
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-secondary br-50" onClick={toggleNotificationView}>
            <i className="me-1 bi bi-hourglass-split"></i>
            {isShowingRead ? texts['see-unread'] : texts['see-read']}
          </button>
          <button className="btn btn-sm btn-danger br-50" onClick={markAllAsRead} title={texts['delete-all']}>
            <i className="bi bi-trash2"></i>
          </button>
          <button className="btn btn-sm btn-secondary br-50" onClick={onClose} title={texts.close}>
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      </div>
      <div className="px-3 pt-3" style={{ maxHeight: '300px', overflowY: 'auto' }}>
        {isLoading ? (
          <div className="d-flex justify-content-center align-items-center my-3">
            <div className="spinner-grow text-dark" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : isShowingRead ? (
          readNotifications.length === 0 ? (
            <p className="text-muted text-center mt-3">{texts['no-notifications']}</p>
          ) : (
            renderNotificationList(readNotifications)
          )
        ) : notifications.length === 0 ? (
          <p className="text-muted text-center mt-3">{texts['no-notifications']}</p>
        ) : (
          renderNotificationList(notifications)
        )}
      </div>
    </div>
  );
};

export default NotificationDropdown;
