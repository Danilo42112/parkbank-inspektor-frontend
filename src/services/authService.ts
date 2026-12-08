import { apiRequest, type User } from './api';

export interface AuthResult {
  user: User;
  tokens: { accessToken: string; refreshToken: string };
}

export function loginRequest(email: string, password: string): Promise<AuthResult> {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function googleLoginRequest(idToken: string): Promise<AuthResult> {
  return apiRequest('/auth/google', {
    method: 'POST',
    body: JSON.stringify({ idToken }),
  });
}

export function registerRequest(name: string, email: string, password: string): Promise<{ user: User }> {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export function getCurrentUser(): Promise<{ user: User }> {
  return apiRequest('/auth/me');
}

export function logoutRequest(): Promise<{ message: string }> {
  return apiRequest('/auth/logout', { method: 'POST' });
}

export function updateUserName(name: string): Promise<{ user: User }> {
  return apiRequest('/users/me', {
    method: 'PATCH',
    body: JSON.stringify({ name }),
  });
}
