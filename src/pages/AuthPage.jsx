import { useState } from 'react';
import {
  Alert, AlertIcon, Box, Button, FormControl, FormHelperText, FormLabel, Heading, Input, Link, Stack, Text,
} from '@chakra-ui/react';

import { useAuth } from '../auth/AuthContext';

const MIN_PASSWORD_LENGTH = 8;

// Sign in or create an account. Shown instead of the dashboard until the user is signed in.
const AuthPage = () => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === 'register';
  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (isRegister) {
        await register(form);
      } else {
        await login({ email: form.email, password: form.password });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Could not reach the server. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <Box maxW="400px" mx="auto" mt={8} p={6} borderRadius="md" bg="gray.100" _dark={{ bg: 'gray.700' }}>
      <Heading as="h2" size="lg" mb={6}>{isRegister ? 'Create an account' : 'Sign in'}</Heading>
      <form onSubmit={handleSubmit}>
        <Stack spacing={4}>
          {error && (
            <Alert status="error" borderRadius="md">
              <AlertIcon />
              {error}
            </Alert>
          )}
          {isRegister && (
            <FormControl isRequired>
              <FormLabel>Name</FormLabel>
              <Input value={form.name} onChange={update('name')} autoComplete="name" />
            </FormControl>
          )}
          <FormControl isRequired>
            <FormLabel>Email</FormLabel>
            <Input type="email" value={form.email} onChange={update('email')} autoComplete="email" />
          </FormControl>
          <FormControl isRequired>
            <FormLabel>Password</FormLabel>
            <Input
              type="password"
              value={form.password}
              onChange={update('password')}
              minLength={isRegister ? MIN_PASSWORD_LENGTH : undefined}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
            />
            {isRegister && <FormHelperText>At least {MIN_PASSWORD_LENGTH} characters.</FormHelperText>}
          </FormControl>
          <Button type="submit" colorScheme="teal" isLoading={isSubmitting}>
            {isRegister ? 'Create account' : 'Sign in'}
          </Button>
        </Stack>
      </form>
      <Text mt={4} textAlign="center">
        {isRegister ? 'Already have an account? ' : 'New here? '}
        <Link as="button" type="button" color="teal.500" onClick={switchMode}>
          {isRegister ? 'Sign in' : 'Create an account'}
        </Link>
      </Text>
    </Box>
  );
};

export default AuthPage;
