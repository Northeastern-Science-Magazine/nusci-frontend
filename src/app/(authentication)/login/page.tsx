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
import {
  ErrorMessage,
  serverErrorMessage,
  unreachableErrorMessage,
} from '@/lib/helpers/apiErrors';
import { FormError } from '@/design-system/components/FormError';

type LoginFormValues = {
  email: string;
  password: string;
};

// Friendlier versions of the backend's login errors, keyed by its exact messages
const LOGIN_ERRORS: Record<string, string> = {
  // A wrong email or password, or a malformed request
  'Login failed.': 'Incorrect email or password.',
  'Bad Request Body': 'Incorrect email or password.',
  'Pending users cannot log in. Ask an Admin for approval.':
    'Your account is waiting for approval. An admin needs to approve it before you can sign in.',
  'Deactivated users cannot log in. Ask an admin to reactivate your account.':
    'Your account has been deactivated. Ask an admin to reactivate it.',
  'Denied users cannot log in.':
    'Your account request was denied. Contact an admin if you think this is a mistake.',
};

export default function LoginPage() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ErrorMessage | null>(null);
  const [capsLock, setCapsLock] = useState(false);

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
      setError(
        serverErrorMessage(result) ?? {
          message: LOGIN_ERRORS[result.error] ?? result.error,
        },
      );
    } catch (e) {
      // The request never got a response, e.g. the user is offline
      setError(unreachableErrorMessage(e));
    }
    setSubmitting(false);
  };

  // Caps Lock is a common reason a correct password is rejected
  // Points the inputs at the error so screen readers read it with them
  const errorProps = error
    ? { 'aria-invalid': true, 'aria-describedby': 'login-error' }
    : {};

  const checkCapsLock = (e: React.KeyboardEvent<HTMLInputElement>) =>
    setCapsLock(e.getModifierState('CapsLock'));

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
              {...errorProps}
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
                onKeyDown={checkCapsLock}
                onKeyUp={checkCapsLock}
                {...errorProps}
              />
            </FormField>
            {/* Always rendered so screen readers notice when the text appears */}
            <div aria-live="polite">
              {capsLock && (
                <Text size={12} color="black" className="mt-2">
                  Caps Lock is on
                </Text>
              )}
            </div>
          </Box>

          {error && <FormError id="login-error" error={error} />}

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
            <Text size={12} color="sage-green">
              <a href="/forgot-password" className="underline">
                Forgot your password?
              </a>
            </Text>
          </Box>
        </Form>
      </MediaCard>
    </Flex>
  );
}
