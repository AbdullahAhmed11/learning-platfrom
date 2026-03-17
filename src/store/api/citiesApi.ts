import { baseApi } from './baseApi';

export interface City {
  id: string;
  name: string;
  countryId: string;
  country?: {
    id: string;
    name: string;
    code: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateCityRequest {
  name: string;
  countryId: string;
}

export interface UpdateCityRequest {
  name?: string;
  countryId?: string;
}

export const citiesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllCities: builder.query<City[], void>({
      query: () => '/cities',
      transformResponse: (response: { success: boolean; data: City[]; message?: string }) => response.data,
      providesTags: ['City'],
    }),
    getCitiesByCountryId: builder.query<City[], string>({
      query: (countryId) => `/cities/country/${countryId}`,
      transformResponse: (response: { success: boolean; data: City[]; message?: string }) => response.data,
      providesTags: (_result, _error, countryId) => [
        { type: 'City', id: `country-${countryId}` },
      ],
    }),
    getCityById: builder.query<City, string>({
      query: (id) => `/cities/${id}`,
      transformResponse: (response: { success: boolean; data: City; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'City', id }],
    }),
    createCity: builder.mutation<City, CreateCityRequest>({
      query: (body) => ({
        url: '/cities', // POST /api/cities
        method: 'POST',
        body, // { name: string, countryId: string } - e.g., { "name": "New York", "countryId": "694f0fce4db4426e99d5f657" }
      }),
      transformResponse: (response: { success: boolean; data: City; message?: string }) => response.data,
      invalidatesTags: ['City'],
    }),
    updateCity: builder.mutation<City, { id: string; data: UpdateCityRequest }>({
      query: ({ id, data }) => ({
        url: `/cities/${id}`, // PUT /api/cities/:id
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: City; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'City', id }, 'City'],
    }),
    deleteCity: builder.mutation<void, string>({
      query: (id) => ({
        url: `/cities/${id}`, // DELETE /api/cities/:id
        method: 'DELETE',
      }),
      invalidatesTags: ['City'],
    }),
  }),
});

export const {
  useGetAllCitiesQuery,
  useGetCitiesByCountryIdQuery,
  useGetCityByIdQuery,
  useCreateCityMutation,
  useUpdateCityMutation,
  useDeleteCityMutation,
} = citiesApi;

