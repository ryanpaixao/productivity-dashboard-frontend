import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChakraProvider } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MockAdapter from 'axios-mock-adapter';

import App from './App';
import API from './api/axiosAPI';
import { AuthProvider } from './auth/AuthContext';

const renderApp = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <ChakraProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ChakraProvider>
    </QueryClientProvider>,
  );
};

describe('signing in', () => {
  let mock;
  beforeEach(() => {
    mock = new MockAdapter(API);
    mock.onGet('/tasks').reply(200, []);
  });
  afterEach(() => mock.restore());

  it('shows the sign-in form when signed out', () => {
    renderApp();

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
  });

  it('shows the dashboard after a successful sign-in', async () => {
    const user = userEvent.setup();
    mock.onPost('/auth/login', { email: 'alice@example.com', password: 'secret-pass' })
      .reply(200, { token: 'new-token' });
    renderApp();

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'secret-pass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBe('new-token');
  });

  it('shows the server\'s error message when sign-in fails', async () => {
    const user = userEvent.setup();
    mock.onPost('/auth/login').reply(401, { error: 'Invalid email or password' });
    renderApp();

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrong-pass');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('creates an account and signs in', async () => {
    const user = userEvent.setup();
    mock.onPost('/auth/register').reply(201, { token: 'fresh-token' });
    renderApp();

    await user.click(screen.getByRole('button', { name: 'Create an account' }));
    await user.type(screen.getByLabelText(/name/i), 'Alice');
    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'long-enough');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(JSON.parse(mock.history.post[0].data)).toEqual({
      name: 'Alice', email: 'alice@example.com', password: 'long-enough',
    });
  });

  it('returns to the sign-in form after signing out', async () => {
    const user = userEvent.setup();
    localStorage.setItem('token', 'existing-token');
    renderApp();

    await user.click(await screen.findByRole('button', { name: 'Sign out' }));

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('returns to the sign-in form when the token has expired', async () => {
    localStorage.setItem('token', 'expired-token');
    mock.onGet('/tasks').reply(401, { error: 'Invalid or expired token' });
    renderApp();

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });
});
