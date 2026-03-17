import { baseApi } from './baseApi';

export interface PaymentWallet {
  id: string;
  name: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentWalletRequest {
  name: string;
  phone: string;
  isActive?: boolean;
}

export interface UpdatePaymentWalletRequest {
  name?: string;
  phone?: string;
  isActive?: boolean;
}

export const paymentWalletsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllPaymentWallets: builder.query<PaymentWallet[], void>({
      query: () => '/payment-wallets',
      transformResponse: (response: { success: boolean; data: PaymentWallet[]; message?: string }) =>
        response.data,
      providesTags: ['PaymentWallet'],
    }),
    getPaymentWalletById: builder.query<PaymentWallet, string>({
      query: (id) => `/payment-wallets/${id}`,
      transformResponse: (response: { success: boolean; data: PaymentWallet; message?: string }) =>
        response.data,
      providesTags: (_result, _error, id) => [{ type: 'PaymentWallet', id }],
    }),
    createPaymentWallet: builder.mutation<PaymentWallet, CreatePaymentWalletRequest>({
      query: (body) => ({
        url: '/payment-wallets',
        method: 'POST',
        body,
      }),
      transformResponse: (response: { success: boolean; data: PaymentWallet; message?: string }) =>
        response.data,
      invalidatesTags: ['PaymentWallet'],
    }),
    updatePaymentWallet: builder.mutation<
      PaymentWallet,
      { id: string; data: UpdatePaymentWalletRequest }
    >({
      query: ({ id, data }) => ({
        url: `/payment-wallets/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: PaymentWallet; message?: string }) =>
        response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'PaymentWallet', id }, 'PaymentWallet'],
    }),
    deletePaymentWallet: builder.mutation<void, string>({
      query: (id) => ({
        url: `/payment-wallets/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['PaymentWallet'],
    }),
  }),
});

export const {
  useGetAllPaymentWalletsQuery,
  useGetPaymentWalletByIdQuery,
  useCreatePaymentWalletMutation,
  useUpdatePaymentWalletMutation,
  useDeletePaymentWalletMutation,
} = paymentWalletsApi;
