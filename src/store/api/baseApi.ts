import { createApi, fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import Cookies from 'js-cookie';

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api',
  prepareHeaders: (headers, { extra, endpoint }) => {
    // Get token from cookies - this will be called for EVERY API request
    const token = Cookies.get('token');

    // Do not send token for public endpoints (e.g. student register)
    const publicEndpoints = ['registerStudent'];
    const isPublic = publicEndpoints.includes(endpoint || '');

    // Always send token if it exists and this is not a public endpoint
    if (token && !isPublic) {
      headers.set('authorization', `Bearer ${token}`);
      // Debug: log token presence (remove in production)
      if (import.meta.env.DEV) {
        console.log('Token found, adding to request headers');
      }
    } else {
      // Debug: log when token is missing
      if (import.meta.env.DEV) {
        console.warn('No token found in cookies');
      }
    }
    
    // Only set Content-Type for non-FormData requests (FormData endpoints send multipart; browser sets boundary)
    const skipContentType = (extra as any)?.skipContentType;
    const formDataEndpoints = ['requestBuildExam', 'requestBuildExamFor', 'requestPurchase', 'requestPlanPurchase', 'registerStudent', 'importQuestionsFromFile'];
    const isFormData = formDataEndpoints.some((n) => (endpoint || '').includes(n));
    if (!skipContentType && !headers.has('Content-Type') && !isFormData) {
      headers.set('Content-Type', 'application/json');
    }
    
    return headers;
  },
  credentials: 'include', // Include credentials (cookies) in requests
});

// Enhanced baseQuery with better error handling
const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  // Make the request
  let result = await baseQuery(args, api, extraOptions);
  
  // Handle 401 Unauthorized - clear token and redirect to login
  if (result.error && result.error.status === 401) {
    Cookies.remove('token');
    // Redirect will be handled by ProtectedRoute component
    console.warn('Authentication failed. Token cleared.');
  }
  
  // Handle 500 errors - log for debugging
  if (result.error && result.error.status === 500) {
    console.error('Server error:', result.error);
  }
  
  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'User',
    'Country',
    'City',
    'EducationalStage',
    'EducationalMaterial',
    'QualityOfEducation',
    'Color',
    'Teacher',
    'Student',
    'StudentTeacher',
    'SubMaterial',
    'Chapter',
    'Lecture',
    'Question',
    'Exam',
    'ExamBuild',
    'ExamBuildRequest',
    'Plan',
    'PlanPurchase',
    'TabsConfig',
    'News',
    'CommonExamMistake',
    'ReferralUse',
    'ChallengeRequest',
    'Challenge',
    'PaymentWallet',
    'ExamPurchase',
  ],
  endpoints: () => ({}),
  // Cache configuration
  keepUnusedDataFor: 60, // Keep unused data for 60 seconds
  refetchOnMountOrArgChange: 30, // Refetch if data is older than 30 seconds
  refetchOnFocus: true, // Refetch when window regains focus
  refetchOnReconnect: true, // Refetch when network reconnects
});

