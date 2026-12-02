'use client';

import { useState } from 'react';
import { Form, FormField } from '@/primitives/Form';
import { SubmitHandler } from 'react-hook-form';
import MediaCard from '@/design-system/components/MediaCard';
import TextInput from '@/primitives/TextInput';
import Button from '@/primitives/Button';
import Box from '@/primitives/Box';
import Text from '@/primitives/Text';
import { Flex } from '@/primitives/Flex';
import { apiLogin } from '@/lib/api/users';
import { normalizeEmail } from '@/lib/helpers/email';

type LoginFormValues = {
  email: string;
  password: string;
};

// The backend's messages for a wrong email or password, and for a malformed request
const FAILED_LOGIN_ERRORS = ['Login failed.', 'Bad Request Body'];

export default function LoginPage() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit: SubmitHandler<LoginFormValues> = async (data) => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await apiLogin(data);
      // Someone already logged in just goes to their profile
      if (result.ok || result.error === 'Already logged in.') {
        // Stays disabled while the profile loads
        window.location.href = `/internal/profile`;
        return;
      }
      // Pending, denied, and deactivated accounts get the backend's explanation
      setError(
        FAILED_LOGIN_ERRORS.includes(result.error)
          ? 'Incorrect email or password.'
          : result.error,
      );
    } catch {
      setError("Couldn't sign in. Please try again.");
    }
    setSubmitting(false);
  };

  return (
    <Flex className="min-h-screen items-center justify-center p-4 bg-sage-green">
      <MediaCard
        mediaType="image"
        mediaDirection="right"
        imageProps={{
          src: 'https://media.istockphoto.com/id/488961976/photo/exploding-nebula.jpg?s=612x612&w=0&k=20&c=QEfXvnU0ckq0SWNEXTzZnzUpjBDwmweU3a8VoIcBveA=',
          alt: 'landing',
        }}
        size="lg"
        rounded="rounded"
        onHover={false}
        className="max-w-7xl w-full [&_.media-container]:flex-1"
        color="white"
      >
        <Text size={48} style="bold" color="forest-green" className="p-5 pb-0">
          Welcome back to NU Sci!
        </Text>
        <Form<LoginFormValues>
          onSubmit={onSubmit}
          options={{
            defaultValues: {
              email: '',
              password: '',
            },
          }}
          className="space-y-8 mt-6 p-5"
        >
          <FormField<LoginFormValues>
            name="email"
            rules={{
              required: 'Email is required',
              validate: (value: string) =>
                /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(
                  normalizeEmail(value),
                ) || 'Please enter a valid email',
            }}
          >
            <TextInput
              variant="outline"
              size="md"
              color="black"
              label="Email"
              placeholder="email@northeastern.edu"
              className="w-full"
              autoComplete="email"
            />
          </FormField>

          <Box>
            <FormField<LoginFormValues>
              name="password"
              rules={{
                required: 'Password is required',
              }}
            >
              <TextInput
                variant="outline"
                size="md"
                color="black"
                label="Password"
                placeholder="Enter your password"
                className="w-full"
                type="password"
                autoComplete="current-password"
              />
            </FormField>
          </Box>

          {error && (
            <Text size={14} color="red">
              {error}
            </Text>
          )}

          <Button
            variant="default"
            size="md"
            color="forest-green"
            type="submit"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </Button>

          <Box className="flex flex-col gap-2 text-left mt-4">
            <Text size={12} color="sage-green">
              Or sign in with a{' '}
              <a href="/otp" className="underline">
                one-time password
              </a>
            </Text>
          </Box>
        </Form>
      </MediaCard>
    </Flex>
  );
}
