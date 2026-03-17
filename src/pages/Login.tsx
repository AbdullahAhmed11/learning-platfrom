import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSigninMutation } from '../store/api/authApi';
import Cookies from 'js-cookie';

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [signin, { isLoading, error }] = useSigninMutation();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const result = await signin(formData).unwrap();
      
      const token = result.data?.token || result.token;
      
      if (!token) {
        console.error('No token received from server');
        return;
      }
      
      Cookies.set('token', token, { 
        expires: 7,
        sameSite: 'lax',
        secure: false,
      });
      
      const storedToken = Cookies.get('token');
      if (!storedToken) {
        console.error('Failed to store token in cookie');
      } else {
        console.log('Token stored successfully');
      }
      
      navigate('/');
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {t('login.signInTitle')}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {t('login.createAccount')}{' '}
            <Link to="/signup" className="font-medium text-blue-600 hover:text-blue-500">
              {t('login.signup')}
            </Link>
            {' · '}
            <Link to="/student-login" className="font-medium text-blue-600 hover:text-blue-500">
              {t('login.studentLogin')}
            </Link>
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-sm">
                {'data' in error && typeof error.data === 'object' && error.data && 'error' in error.data
                  ? typeof error.data.error === 'object' && error.data.error && 'message' in error.data.error
                    ? String(error.data.error.message)
                    : t('login.invalidCredentials')
                  : t('login.invalidCredentials')}
              </p>
            </div>
          )}
          
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">
                {t('login.email')}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder={t('login.emailPlaceholder')}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                {t('login.password')}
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
                placeholder={t('login.passwordPlaceholder')}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? t('login.signingIn') : t('login.submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
