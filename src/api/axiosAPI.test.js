import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import MockAdapter from 'axios-mock-adapter';

import API from './axiosAPI';
import { LOGOUT_EVENT } from '../auth/tokenStorage';

describe('API client', () => {
  let mock;
  beforeEach(() => { mock = new MockAdapter(API); });
  afterEach(() => mock.restore());

  it('sends the stored token as a Bearer header', async () => {
    localStorage.setItem('token', 'abc123');
    mock.onGet('/tasks').reply((config) => [200, { auth: config.headers.Authorization }]);

    const res = await API.get('/tasks');

    expect(res.data.auth).toBe('Bearer abc123');
  });

  it('sends no Authorization header when signed out', async () => {
    mock.onGet('/tasks').reply((config) => [200, { auth: config.headers.Authorization ?? null }]);

    const res = await API.get('/tasks');

    expect(res.data.auth).toBeNull();
  });

  it('signs the user out when the API answers 401', async () => {
    localStorage.setItem('token', 'expired');
    const onLogout = vi.fn();
    window.addEventListener(LOGOUT_EVENT, onLogout);
    mock.onGet('/tasks').reply(401, { error: 'Invalid or expired token' });

    await expect(API.get('/tasks')).rejects.toThrow();

    expect(localStorage.getItem('token')).toBeNull();
    expect(onLogout).toHaveBeenCalledOnce();
    window.removeEventListener(LOGOUT_EVENT, onLogout);
  });

  it('keeps the user signed in on other errors', async () => {
    localStorage.setItem('token', 'valid');
    mock.onGet('/tasks').reply(500);

    await expect(API.get('/tasks')).rejects.toThrow();

    expect(localStorage.getItem('token')).toBe('valid');
  });
});
