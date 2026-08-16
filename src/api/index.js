import { apiRequest, getResponseData } from './client.js';

export { API_BASE_URL, ApiError, apiRequest, buildQuery, toFormData } from './client.js';
export { getCurrentUser, login, logout, register, updateProfile } from './auth.js';
export { listProjects, getProject, createProject, updateProject, deleteProject } from './projects.js';
export { listCategories } from './categories.js';
export { listBookmarks, toggleBookmark } from './bookmarks.js';
export { toggleFavorite } from './favorites.js';
export { addCollaborator, removeCollaborator } from './collaborators.js';
export { getDashboard } from './dashboard.js';

export const getApiInfo = async () => {
  return getResponseData(await apiRequest('index.php'));
};
