import { apiRequest, getResponseData } from './client.js';

export const getDashboard = async () => getResponseData(await apiRequest('dashboard/index.php'));

