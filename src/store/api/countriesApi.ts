import { baseApi } from './baseApi';

export interface Country {
  id: string;
  name: string;
  code: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCountryRequest {
  name: string;
  code: string;
}

export interface UpdateCountryRequest {
  name?: string;
  code?: string;
}

export const countriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllCountries: builder.query<Country[], void>({
      query: () => '/countries',
      transformResponse: (response: { success: boolean; data: Country[]; message?: string }) => response.data,
      providesTags: ['Country'],
    }),
    getCountryById: builder.query<Country, string>({
      query: (id) => `/countries/${id}`,
      transformResponse: (response: { success: boolean; data: Country; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Country', id }],
    }),
    createCountry: builder.mutation<Country, CreateCountryRequest>({
      query: (body) => ({
        url: '/countries', // POST /api/countries
        method: 'POST',
        body, // { name: string, code: string }
      }),
      transformResponse: (response: { success: boolean; data: Country; message?: string }) => response.data,
      invalidatesTags: ['Country'],
    }),
    updateCountry: builder.mutation<Country, { id: string; data: UpdateCountryRequest }>({
      query: ({ id, data }) => ({
        url: `/countries/${id}`, // PUT /api/countries/:id
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: Country; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Country', id }, 'Country'],
    }),
    deleteCountry: builder.mutation<void, string>({
      query: (id) => ({
        url: `/countries/${id}`, // DELETE /api/countries/:id
        method: 'DELETE',
      }),
      invalidatesTags: ['Country'],
    }),
  }),
});

export const {
  useGetAllCountriesQuery,
  useGetCountryByIdQuery,
  useCreateCountryMutation,
  useUpdateCountryMutation,
  useDeleteCountryMutation,
} = countriesApi;

