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

export const changePassword = async passwords => getResponseData(await apiRequest('auth/change-password.php', {
  method: 'POST',
  body: passwords,
}));

export const updateProfile = async profile => {
  const form = new FormData();
  form.append('username', profile.name || '');
  form.append('email', profile.email || '');
  form.append('major', profile.major || '');
  form.append('roll_number', profile.rollNumber || '');
  form.append('batch', profile.classYear || '');
  form.append('birthday', profile.birthday || '');
  form.append('address', profile.address || '');
  form.append('bio', profile.bio || '');
  if (profile.profileImageFile instanceof File) form.append('profile_image', profile.profileImageFile);

  const response = await apiRequest('auth/update.php', { method: 'POST', body: form });
  return getResponseData(response) ?? response?.user ?? {};
};

