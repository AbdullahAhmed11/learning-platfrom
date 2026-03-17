import { useGetAllCountriesQuery } from '../store/api/countriesApi';
import { useSigninMutation } from '../store/api/authApi';

// Example component showing how to use RTK Query hooks
export const ExampleUsage = () => {
  // Query example - automatically fetches and caches data
  const { data: countries, isLoading, error } = useGetAllCountriesQuery();

  // Mutation example - for POST/PUT/DELETE operations
  const [signin, { isLoading: isSigningIn }] = useSigninMutation();

  const handleSignin = async () => {
    try {
      const result = await signin({
        email: 'user@example.com',
        password: 'password123',
      }).unwrap();

      // Save token to localStorage
      const token = result.data?.token;
      if (token) {
        localStorage.setItem('token', token);
      }
      console.log('Signed in successfully:', result);
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  };

  if (isLoading) return <div>Loading countries...</div>;
  if (error) return <div>Error loading countries</div>;

  return (
    <div>
      <h2>Countries</h2>
      <ul>
        {countries?.map((country) => (
          <li key={country.id}>
            {country.name} ({country.code})
          </li>
        ))}
      </ul>

      <button onClick={handleSignin} disabled={isSigningIn}>
        {isSigningIn ? 'Signing in...' : 'Sign In'}
      </button>
    </div>
  );
};

