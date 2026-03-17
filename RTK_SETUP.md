# RTK Query Setup Guide

Redux Toolkit Query (RTK Query) has been set up in the dashboard. This guide explains how to use it.

## Installation

First, install the dependencies:

```bash
cd dashboard
npm install
```

## Structure

```
dashboard/src/store/
├── api/
│   ├── baseApi.ts              # Base API configuration
│   ├── authApi.ts              # Authentication endpoints
│   ├── usersApi.ts             # User CRUD endpoints
│   ├── countriesApi.ts         # Country CRUD endpoints
│   ├── citiesApi.ts            # City CRUD endpoints
│   ├── educationalStagesApi.ts # Educational Stage CRUD endpoints
│   ├── educationalMaterialsApi.ts # Educational Material CRUD endpoints
│   ├── qualityOfEducationsApi.ts  # Quality of Education CRUD endpoints
│   └── colorsApi.ts              # Theme colors endpoints
├── store.ts                    # Redux store configuration
└── hooks.ts                    # Typed hooks
```

## Usage Examples

### Query (GET requests)

```tsx
import { useGetAllCountriesQuery } from '../store/api/countriesApi';

function CountriesList() {
  const { data, isLoading, error, refetch } = useGetAllCountriesQuery();

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <ul>
      {data?.map((country) => (
        <li key={country.id}>{country.name}</li>
      ))}
    </ul>
  );
}
```

### Mutation (POST/PUT/DELETE requests)

```tsx
import { useCreateCountryMutation } from '../store/api/countriesApi';

function CreateCountry() {
  const [createCountry, { isLoading, error }] = useCreateCountryMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await createCountry({
        name: 'United States',
        code: 'US',
      }).unwrap();
      console.log('Created:', result);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Creating...' : 'Create Country'}
      </button>
    </form>
  );
}
```

### Authentication

```tsx
import { useSigninMutation } from '../store/api/authApi';

function LoginForm() {
  const [signin, { isLoading }] = useSigninMutation();

  const handleLogin = async () => {
    try {
      const result = await signin({
        email: 'user@example.com',
        password: 'password123',
      }).unwrap();

      // Token is automatically added to headers via baseApi
      localStorage.setItem('token', result.token);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return <button onClick={handleLogin}>Sign In</button>;
}
```

## Available API Hooks

### Authentication
- `useSignupMutation()` - Sign up
- `useSigninMutation()` - Sign in

### Users
- `useGetAllUsersQuery()` - Get all users
- `useGetUserByIdQuery(id)` - Get user by ID
- `useUpdateUserMutation()` - Update user
- `useDeleteUserMutation()` - Delete user

### Countries
- `useGetAllCountriesQuery()` - Get all countries
- `useGetCountryByIdQuery(id)` - Get country by ID
- `useCreateCountryMutation()` - Create country
- `useUpdateCountryMutation()` - Update country
- `useDeleteCountryMutation()` - Delete country

### Cities
- `useGetAllCitiesQuery(countryId?)` - Get all cities (optional filter)
- `useGetCitiesByCountryIdQuery(countryId)` - Get cities by country
- `useGetCityByIdQuery(id)` - Get city by ID
- `useCreateCityMutation()` - Create city
- `useUpdateCityMutation()` - Update city
- `useDeleteCityMutation()` - Delete city

### Educational Stages
- `useGetAllEducationalStagesQuery()` - Get all stages
- `useGetEducationalStageByIdQuery(id)` - Get stage by ID
- `useCreateEducationalStageMutation()` - Create stage
- `useUpdateEducationalStageMutation()` - Update stage
- `useDeleteEducationalStageMutation()` - Delete stage

### Educational Materials
- `useGetAllEducationalMaterialsQuery()` - Get all materials
- `useGetEducationalMaterialByIdQuery(id)` - Get material by ID
- `useCreateEducationalMaterialMutation()` - Create material
- `useUpdateEducationalMaterialMutation()` - Update material
- `useDeleteEducationalMaterialMutation()` - Delete material

### Quality of Educations
- `useGetAllQualityOfEducationsQuery()` - Get all qualities
- `useGetQualityOfEducationByIdQuery(id)` - Get quality by ID
- `useCreateQualityOfEducationMutation()` - Create quality
- `useUpdateQualityOfEducationMutation()` - Update quality
- `useDeleteQualityOfEducationMutation()` - Delete quality

### Colors (Theme)
- `useGetColorsQuery()` - Get theme colors
- `useUpdateColorsMutation()` - Update theme colors

## Features

- ✅ Automatic caching and refetching
- ✅ Loading and error states
- ✅ TypeScript support
- ✅ Automatic token injection from cookies
- ✅ Cache invalidation on mutations
- ✅ Optimistic updates support
- ✅ Redux DevTools integration (development only)
- ✅ Automatic refetch on focus/reconnect
- ✅ Smart cache management (60s unused data retention)

## Configuration

### Store Configuration

The Redux store is configured with:
- RTK Query API reducer
- RTK Query middleware
- Redux DevTools (enabled in development)
- Optimized serializable checks for RTK Query

### Base API Configuration

The base API includes:
- **Base URL**: `/api` (proxied to `http://localhost:3000` in development)
- **Token Management**: Automatically reads from cookies via `js-cookie`
- **Error Handling**: Automatic 401 handling (clears token)
- **Cache Settings**:
  - Unused data retention: 60 seconds
  - Refetch threshold: 30 seconds
  - Refetch on window focus: Enabled
  - Refetch on reconnect: Enabled

## Token Management

The token is automatically read from cookies using `js-cookie` and added to request headers. After signin/signup, save the token to cookies:

```tsx
import Cookies from 'js-cookie';

const result = await signin(credentials).unwrap();
Cookies.set('token', result.data.token, { expires: 7 }); // Expires in 7 days
```

The token is automatically included in all API requests via the `prepareHeaders` function in `baseApi.ts`.

## Development Tools

### Redux DevTools

Redux DevTools is automatically enabled in development mode. Install the [Redux DevTools Extension](https://github.com/reduxjs/redux-devtools-extension) for your browser to:
- Inspect API calls
- View cache state
- Time-travel debugging
- Monitor mutations and queries

### Debug Logging

In development mode, the base API logs:
- Token presence in requests
- Missing token warnings
- Authentication failures
- Server errors (500)

