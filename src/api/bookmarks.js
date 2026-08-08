import { apiRequest, getResponseData } from './client.js';

export const listBookmarks = async () => getResponseData(await apiRequest('bookmarks/index.php'));

export const toggleBookmark = async projectId => getResponseData(await apiRequest('bookmarks/toggle.php', {
  method: 'POST',
  body: { project_id: projectId },
}));

