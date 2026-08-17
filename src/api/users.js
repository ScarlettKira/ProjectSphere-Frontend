import { apiRequest, buildQuery, getResponseData } from './client.js';

export const searchUsers = async query => getResponseData(await apiRequest(
  `users/search.php${buildQuery({ q: query })}`,
));
