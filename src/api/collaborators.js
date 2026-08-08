import { apiRequest, getResponseData } from './client.js';

export const addCollaborator = async ({ projectId, member, role = 'Member' }) => getResponseData(
  await apiRequest('collaborators/add.php', {
    method: 'POST',
    body: { project_id: projectId, member, role },
  }),
);

export const removeCollaborator = async ({ projectId, userId }) => getResponseData(
  await apiRequest('collaborators/remove.php', {
    method: 'DELETE',
    body: { project_id: projectId, user_id: userId },
  }),
);

