import { apiRequest, getResponseData } from './client.js';

export const listNotifications = async () => getResponseData(await apiRequest('notifications/index.php'));

export const markNotificationsRead = async () => getResponseData(await apiRequest('notifications/read.php', {
  method: 'POST',
}));
