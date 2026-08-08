const DEFAULT_API_BASE_URL = 'http://localhost/project_sphere_backend';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, errors = {}, response = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.response = response;
  }
}

export function buildQuery(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    query.set(key, String(value));
  });

  const value = query.toString();
  return value ? `?${value}` : '';
}

export function toFormData(values = {}) {
  if (values instanceof FormData) return values;

  const form = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
      value.forEach(item => form.append(key.endsWith('[]') ? key : `${key}[]`, item));
      return;
    }

    form.append(key, value);
  });
  return form;
}

export async function apiRequest(path, options = {}) {
  const { body, headers: customHeaders, ...requestOptions } = options;
  const isFormData = body instanceof FormData;
  const headers = new Headers(customHeaders);
  let requestBody = body;

  if (body !== undefined && body !== null && !isFormData && typeof body !== 'string') {
    headers.set('Content-Type', 'application/json');
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}/${path.replace(/^\//, '')}`, {
    credentials: 'include',
    ...requestOptions,
    headers,
    body: requestBody,
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok || payload?.success === false) {
    throw new ApiError(payload?.message || `Request failed with status ${response.status}.`, {
      status: response.status,
      errors: payload?.errors,
      response: payload,
    });
  }

  return payload;
}

export const getResponseData = response => response?.data;

