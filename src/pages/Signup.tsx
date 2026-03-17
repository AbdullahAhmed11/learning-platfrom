import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSignupMutation } from '../store/api/authApi';
import { useGetAllCountriesQuery } from '../store/api/countriesApi';
import { useGetCitiesByCountryIdQuery } from '../store/api/citiesApi';
import { useGetAllEducationalStagesQuery } from '../store/api/educationalStagesApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { useGetAllQualityOfEducationsQuery } from '../store/api/qualityOfEducationsApi';
import { useLanguage } from '../hooks/useLanguage';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';

export default function Signup() {
  const { t, isRTL } = useLanguage();
  const navigate = useNavigate();
  const [signup, { isLoading, error }] = useSignupMutation();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    country: '',
    userType: '' as 'teacher' | 'student' | 'parent' | '',
    countryId: '',
    educationalStageId: '',
    educationalMaterialId: '',
    qualityOfEducationId: '',
    cityId: '',
    password: '',
    confirmPassword: '',
  });

  // Fetch data for dropdowns
  const { data: countries = [] } = useGetAllCountriesQuery();
  const { data: cities = [] } = useGetCitiesByCountryIdQuery(formData.countryId || '', {
    skip: !formData.countryId || formData.userType !== 'teacher',
  });
  const { data: educationalStages = [] } = useGetAllEducationalStagesQuery(undefined, {
    skip: formData.userType !== 'teacher',
  });
  const { data: educationalMaterials = [] } = useGetAllEducationalMaterialsQuery(undefined, {
    skip: formData.userType !== 'teacher',
  });
  const { data: qualityOfEducations = [] } = useGetAllQualityOfEducationsQuery(undefined, {
    skip: formData.userType !== 'teacher',
  });

  // Reset teacher fields when user type changes
  useEffect(() => {
    if (formData.userType !== 'teacher') {
      setFormData(prev => ({
        ...prev,
        countryId: '',
        educationalStageId: '',
        educationalMaterialId: '',
        qualityOfEducationId: '',
        cityId: '',
      }));
    }
  }, [formData.userType]);

  // Reset city when country changes
  useEffect(() => {
    if (formData.userType === 'teacher') {
      setFormData(prev => ({
        ...prev,
        cityId: '',
      }));
    }
  }, [formData.countryId, formData.userType]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.userType) {
      toast.error(t('signup.selectUserType'));
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error(t('signup.passwordsDoNotMatch'));
      return;
    }

    if (formData.password.length < 6) {
      toast.error(t('signup.passwordTooShort'));
      return;
    }

    // Validate teacher fields
    if (formData.userType === 'teacher') {
      if (!formData.countryId || !formData.educationalStageId || !formData.educationalMaterialId || !formData.qualityOfEducationId || !formData.cityId) {
        toast.error(t('signup.teacherFieldsRequired'));
        return;
      }
    }
    
    try {
      const { confirmPassword, ...rest } = formData;
      const userType = rest.userType as 'teacher' | 'student' | 'parent';

      const signupData = {
        name: rest.name,
        email: rest.email,
        phone: rest.phone,
        country: rest.country,
        userType,
        password: rest.password,
        ...(userType === 'teacher' && {
          countryId: rest.countryId,
          educationalStageId: rest.educationalStageId,
          educationalMaterialId: rest.educationalMaterialId,
          qualityOfEducationId: rest.qualityOfEducationId,
          cityId: rest.cityId,
        }),
      };

      const result = await signup(signupData).unwrap();
      
      const token = result.data?.token;
      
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
      console.error('Signup failed:', err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {t('signup.createAccountTitle')}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {t('signup.signInExisting')}{' '}
            <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">
              {t('signup.login')}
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
                    : t('signup.registrationFailed')
                  : t('signup.registrationFailed')}
              </p>
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                {t('signup.name')}
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder={t('signup.namePlaceholder')}
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                {t('signup.email')}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder={t('signup.emailPlaceholder')}
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                {t('signup.phone')}
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={handleChange}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder={t('signup.phonePlaceholder')}
              />
            </div>

            <div>
              <label htmlFor="userType" className="block text-sm font-medium text-gray-700">
                {t('signup.userType')}
              </label>
              <select
                id="userType"
                name="userType"
                required
                value={formData.userType}
                onChange={handleChange}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
              >
                <option value="">{t('signup.selectUserType')}</option>
                <option value="teacher">{t('signup.userTypeTeacher')}</option>
                <option value="student">{t('signup.userTypeStudent')}</option>
                <option value="parent">{t('signup.userTypeParent')}</option>
              </select>
            </div>

            <div>
              <label htmlFor="country" className="block text-sm font-medium text-gray-700">
                {t('signup.country')}
              </label>
              <input
                id="country"
                name="country"
                type="text"
                required
                value={formData.country}
                onChange={handleChange}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder={t('signup.countryPlaceholder')}
              />
            </div>

            {/* Teacher-specific fields */}
            {formData.userType === 'teacher' && (
              <>
                <div>
                  <label htmlFor="countryId" className="block text-sm font-medium text-gray-700">
                    {t('signup.countryId')}
                  </label>
                  <select
                    id="countryId"
                    name="countryId"
                    required
                    value={formData.countryId}
                    onChange={handleChange}
                    className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  >
                    <option value="">{t('signup.selectCountry')}</option>
                    {countries.map((country) => (
                      <option key={country.id} value={country.id}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="educationalStageId" className="block text-sm font-medium text-gray-700">
                    {t('signup.educationalStage')}
                  </label>
                  <select
                    id="educationalStageId"
                    name="educationalStageId"
                    required
                    value={formData.educationalStageId}
                    onChange={handleChange}
                    className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  >
                    <option value="">{t('signup.selectEducationalStage')}</option>
                    {educationalStages.map((stage) => (
                      <option key={stage.id} value={stage.id}>
                        {isRTL ? stage.nameAr : stage.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="educationalMaterialId" className="block text-sm font-medium text-gray-700">
                    {t('signup.educationalMaterial')}
                  </label>
                  <select
                    id="educationalMaterialId"
                    name="educationalMaterialId"
                    required
                    value={formData.educationalMaterialId}
                    onChange={handleChange}
                    className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  >
                    <option value="">{t('signup.selectEducationalMaterial')}</option>
                    {educationalMaterials.map((material) => (
                      <option key={material.id} value={material.id}>
                        {isRTL ? material.nameAr : material.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="qualityOfEducationId" className="block text-sm font-medium text-gray-700">
                    {t('signup.qualityOfEducation')}
                  </label>
                  <select
                    id="qualityOfEducationId"
                    name="qualityOfEducationId"
                    required
                    value={formData.qualityOfEducationId}
                    onChange={handleChange}
                    className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  >
                    <option value="">{t('signup.selectQualityOfEducation')}</option>
                    {qualityOfEducations.map((quality) => (
                      <option key={quality.id} value={quality.id}>
                        {isRTL ? quality.nameAr : quality.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="cityId" className="block text-sm font-medium text-gray-700">
                    {t('signup.city')}
                  </label>
                  <select
                    id="cityId"
                    name="cityId"
                    required
                    value={formData.cityId}
                    onChange={handleChange}
                    disabled={!formData.countryId}
                    className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">{t('signup.selectCity')}</option>
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                {t('signup.password')}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                value={formData.password}
                onChange={handleChange}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder={t('signup.passwordPlaceholder')}
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                {t('signup.confirmPassword')}
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder={t('signup.confirmPasswordPlaceholder')}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? t('signup.creatingAccount') : t('signup.submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
