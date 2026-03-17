import { baseApi } from './baseApi';

export interface Plan {
  id: string;
  name: string;
  description?: string;
  price: number;
  features: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePlanRequest {
  name: string;
  description?: string;
  price: number;
  features?: string[];
}

export interface UpdatePlanRequest {
  name?: string;
  description?: string;
  price?: number;
  features?: string[];
}

export const plansApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllPlans: builder.query<Plan[], void>({
      query: () => '/plans',
      transformResponse: (res: { success: boolean; data: Plan[] }) => res.data,
      providesTags: ['Plan'],
    }),
    getPlanById: builder.query<Plan, string>({
      query: (id) => `/plans/${id}`,
      transformResponse: (res: { success: boolean; data: Plan }) => res.data,
      providesTags: (_r, _e, id) => [{ type: 'Plan', id }],
    }),
    createPlan: builder.mutation<Plan, CreatePlanRequest>({
      query: (body) => ({ url: '/plans', method: 'POST', body }),
      transformResponse: (res: { success: boolean; data: Plan }) => res.data,
      invalidatesTags: ['Plan'],
    }),
    updatePlan: builder.mutation<Plan, { id: string; data: UpdatePlanRequest }>({
      query: ({ id, data }) => ({ url: `/plans/${id}`, method: 'PUT', body: data }),
      transformResponse: (res: { success: boolean; data: Plan }) => res.data,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Plan', id }, 'Plan'],
    }),
    deletePlan: builder.mutation<void, string>({
      query: (id) => ({ url: `/plans/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Plan'],
    }),
  }),
});

export const {
  useGetAllPlansQuery,
  useGetPlanByIdQuery,
  useCreatePlanMutation,
  useUpdatePlanMutation,
  useDeletePlanMutation,
} = plansApi;
