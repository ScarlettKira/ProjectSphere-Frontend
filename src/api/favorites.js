import { apiRequest, getResponseData } from './client.js';

export const toggleFavorite = async projectId => getResponseData(await apiRequest('favorites/toggle.php', {
  method: 'POST',
  body: { project_id: projectId },
}));

