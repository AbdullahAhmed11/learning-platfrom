import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStudentLoginMutation } from '../store/api/authApi';
import Cookies from 'js-cookie';

export default function StudentLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [studentLogin, { isLoading, error }] = useStudentLoginMutation();

  const [formData, setFormData] = useState({
    code: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const result = await studentLogin({
        code: formData.code.trim(),
        password: formData.password,
      }).unwrap();

      const token = result?.token;
      if (!token) {
        console.error('No token received');
        return;
      }

      Cookies.set('token', token, {
        expires: 7,
        sameSite: 'lax',
        secure: false,
      });

      navigate('/');
    } catch (err) {
      console.error('Student login failed:', err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {t('studentLogin.title')}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {t('studentLogin.useCode')}{' '}
            <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">
              {t('studentLogin.teacherLogin')}
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-sm">
                {'data' in error && typeof error.data === 'object' && error.data && 'error' in error.data
                  ? typeof (error.data as any).error === 'object' &&
                    (error.data as any).error &&
                    'message' in (error.data as any).error
                    ? String((error.data as any).error.message)
                    : t('studentLogin.invalidCredentials')
                  : t('studentLogin.invalidCredentials')}
              </p>
            </div>
          )}

          <div className="rounded-md shadow-sm space-y-px">
            <div>
              <label htmlFor="code" className="sr-only">
                {t('studentLogin.code')}
              </label>
              <input
                id="code"
                name="code"
                type="text"
                autoComplete="username"
                required
                value={formData.code}
                onChange={handleChange}
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm uppercase"
                placeholder={t('studentLogin.codePlaceholder')}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                {t('studentLogin.password')}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleChange}
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder={t('studentLogin.passwordPlaceholder')}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? t('login.signingIn') : t('studentLogin.submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
