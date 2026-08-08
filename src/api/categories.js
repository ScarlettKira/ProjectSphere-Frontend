import { apiRequest, getResponseData } from './client.js';

export const listCategories = async () => getResponseData(await apiRequest('categories/index.php'));

