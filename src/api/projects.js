import { apiRequest, buildQuery, getResponseData, toFormData } from './client.js';

export async function listProjects({ page, limit, search, categoryId, userId } = {}) {
  const query = buildQuery({
    page,
    limit,
    search,
    category_id: categoryId,
    user_id: userId,
  });
  return getResponseData(await apiRequest(`projects/index.php${query}`));
}

export const getProject = async projectId => getResponseData(await apiRequest(
  `projects/show.php${buildQuery({ id: projectId })}`,
));

export async function createProject(project) {
  return getResponseData(await apiRequest('projects/create.php', {
    method: 'POST',
    body: toFormData(project),
  }));
}

export async function updateProject(projectId, changes) {
  const form = toFormData(changes);
  form.set('project_id', String(projectId));

  return getResponseData(await apiRequest('projects/update.php', {
    method: 'POST',
    body: form,
  }));
}

export const deleteProject = async projectId => getResponseData(await apiRequest('projects/delete.php', {
  method: 'DELETE',
  body: { project_id: projectId },
}));

