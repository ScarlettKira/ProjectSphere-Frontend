import { apiRequest, getResponseData } from './client.js';

export const register = async credentials => getResponseData(await apiRequest('auth/register.php', {
  method: 'POST',
  body: credentials,
}));

export const login = async credentials => getResponseData(await apiRequest('auth/login.php', {
  method: 'POST',
  body: credentials,
}));

export const logout = async () => getResponseData(await apiRequest('auth/logout.php', {
  method: 'POST',
}));

export const getCurrentUser = async () => getResponseData(await apiRequest('auth/me.php'));

