import { baseApi } from './baseApi';

export interface SignupRequest {
  name: string;
  email: string;
  phone: string;
  country: string;
  userType: 'teacher' | 'student' | 'parent';
  countryId?: string;
  educationalStageId?: string;
  educationalMaterialId?: string;
  qualityOfEducationId?: string;
  cityId?: string;
  password: string;
}

export interface SigninRequest {
  email: string;
  password: string;
}

/** Student login: code (student code) + password; optional coupon = friend's student code (referrer gets 50 points once). */
export interface StudentLoginRequest {
  code: string;
  password: string;
}

/** Current plan when student has an approved subscription */
export interface StudentPlanInfo {
  id: string;
  name: string;
  price: number;
  description?: string;
  features: string[];
}

/** Stats returned for student on login (signin or studentLogin) */
export interface StudentLoginStats {
  numberOfExams: number;
  /** Number of exams the student has bought (approved exam purchases). */
  numberOfPurchasedExams: number;
  currentPlan: StudentPlanInfo | null;
  totalPoints: number;
  level: number;
  successPercentage: number;
  failedPercentage: number;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: {
      id: string;
      name: string;
      email: string;
      phone: string;
      country: string;
      userType: 'teacher' | 'student' | 'parent';
      countryId?: string;
      educationalStageId?: string;
      educationalMaterialId?: string;
      qualityOfEducationId?: string;
      cityId?: string;
      /** Present when userType is student */
      level?: number;
      totalPoints?: number;
      stats?: StudentLoginStats;
    };
    token: string;
  };
  message: string;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    signup: builder.mutation<AuthResponse, SignupRequest>({
      query: (body) => ({
        url: '/users/signup',
        method: 'POST',
        body,
      }),
    }),
    signin: builder.mutation<AuthResponse, SigninRequest>({
      query: (body) => ({
        url: '/users/signin',
        method: 'POST',
        body,
      }),
    }),
    studentLogin: builder.mutation<StudentLoginResponse, StudentLoginRequest>({
      query: (body) => ({
        url: '/users/student/login',
        method: 'POST',
        body,
      }),
      transformResponse: (response: { success: boolean; data: StudentLoginResponse; message?: string }) =>
        response.data ?? response,
    }),
  }),
});

export interface StudentLoginResponse {
  student: {
    id: string;
    name: string;
    email: string;
    phone: string;
    country: string;
    userType: 'student';
    username?: string;
    image?: string;
    birthday?: string;
    studentCode?: string;
    educationalStageId?: string;
    level: number;
    totalPoints: number;
    createdAt: string;
    updatedAt: string;
    stats?: StudentLoginStats;
  };
  token: string;
}

export const { useSignupMutation, useSigninMutation, useStudentLoginMutation } = authApi;

