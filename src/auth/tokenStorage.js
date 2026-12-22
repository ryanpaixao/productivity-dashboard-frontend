// Where the login token lives between visits. Kept in one place so the API
// client and the auth state always agree.
const TOKEN_KEY = 'token';
export const LOGOUT_EVENT = 'auth:logout';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);
