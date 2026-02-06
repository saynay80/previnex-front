import { useEffect } from 'react';
import { useNotification } from '@/contexts/NotificationContext';
import { generateName } from '../../utils/notifications';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import apiService from '@/services/apiService';

export async function useNotificationsLoader(intervalMs = 60000) {
  const { addNotification, clearNotifications } = useNotification();

  const formatDate = (ISOdate) => {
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
  };

  const fetchUnreadNotifications = async () => {
    const languageId = await useModuleTranslations();

    try {
      const response = await apiService.get('/notifications/unread');
      const { data } = response;
      if (data.length) {
        clearNotifications();
        data.forEach((item) => {
          addNotification({
            id: item.id ?? 0,
            title: generateName(item.publication, item.user, item.type, languageId) ?? '-',
            date: item.created_at ? formatDate(item.created_at) : '',
            sale_method_id: item.publication?.sale_method_id
              ? parseInt(item.publication.sale_method_id)
              : 0,
          });

        });
      }
    } catch (error) {
      console.error('Error cargando notificaciones:', error);
    }
  };

  useEffect(() => {
    fetchUnreadNotifications();

    const intervalId = setInterval(() => {
      fetchUnreadNotifications();
    }, intervalMs);

    return () => clearInterval(intervalId);
  }, [intervalMs]);
}
