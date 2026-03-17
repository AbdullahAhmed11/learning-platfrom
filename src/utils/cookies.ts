import Cookies from 'js-cookie';

export const getToken = (): string | undefined => {
  return Cookies.get('token');
};

export const setToken = (token: string, expiresInDays: number = 7): void => {
  Cookies.set('token', token, { expires: expiresInDays });
};

export const removeToken = (): void => {
  Cookies.remove('token');
};

export const isAuthenticated = (): boolean => {
  return !!Cookies.get('token');
};

