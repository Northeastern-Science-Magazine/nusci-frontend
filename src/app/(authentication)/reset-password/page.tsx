'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Form, FormField } from '@/primitives/Form';
import { SubmitHandler } from 'react-hook-form';
import MediaCard from '@/design-system/components/MediaCard';
import TextInput from '@/primitives/TextInput';
import Button from '@/primitives/Button';
import Box from '@/primitives/Box';
import Text from '@/primitives/Text';
import { Flex } from '@/primitives/Flex';
import { apiResetPassword } from '@/lib/api/users';
import { newPasswordRules, PASSWORD_HINT } from '@/lib/helpers/password';

type ResetPasswordFormValues = {
  newPassword: string;
  confirmPassword: string;
};

type PageState = 'loading' | 'ready' | 'invalid' | 'done';

const INVALID_LINK_ERROR = 'This reset link is invalid or has expired.';

const TITLES: Record<PageState, string> = {
  loading: 'Reset your password',
  ready: 'Reset your password',
  invalid: 'This link has expired',
  done: 'Password reset',
};

export default function ResetPasswordPage() {
  const router = useRouter();
  // Reset token is kept in memory only; never logged or stored.
  const tokenRef = useRef<string | null>(null);
  const [pageState, setPageState] = useState<PageState>('loading');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Read the token from /reset-password?token=...
  useEffect(() => {
    // Strict mode runs effects twice, and the first run already removed the token from the URL.
    if (tokenRef.current !== null) return;

    const token = new URLSearchParams(window.location.search).get('token');
    tokenRef.current = token ?? '';
    // Remove the token from the URL so it doesn't leak via history or Referer.
    window.history.replaceState(null, '', window.location.pathname);

    setPageState(token ? 'ready' : 'invalid');
  }, []);

  const onSubmit: SubmitHandler<ResetPasswordFormValues> = async (data) => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await apiResetPassword({
        token: tokenRef.current ?? '',
        newPassword: data.newPassword,
      });
      if (result.ok) {
        setPageState('done');
      } else if (result.error === INVALID_LINK_ERROR) {
        setPageState('invalid');
      } else {
        setError(result.error || "Couldn't reset your password.");
      }
    } catch {
      setError("Couldn't reset your password. Please try again.");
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
          {TITLES[pageState]}
        </Text>

        {pageState === 'ready' && (
          <Form<ResetPasswordFormValues>
            onSubmit={onSubmit}
            options={{
              defaultValues: {
                newPassword: '',
                confirmPassword: '',
              },
            }}
            className="space-y-8 mt-6 p-5"
          >
            <Box>
              <FormField<ResetPasswordFormValues>
                name="newPassword"
                rules={newPasswordRules<ResetPasswordFormValues>()}
              >
                <TextInput
                  variant="outline"
                  size="md"
                  color="black"
                  label="New Password"
                  placeholder="Enter a new password"
                  className="w-full"
                  type="password"
                  autoComplete="new-password"
                />
              </FormField>
              <Text size={12} color="sage-green" className="mt-2">
                {PASSWORD_HINT}
              </Text>
            </Box>

            <FormField<ResetPasswordFormValues>
              name="confirmPassword"
              rules={{
                required: 'Please confirm your new password',
                validate: (value, formValues) =>
                  value === formValues.newPassword || 'Passwords do not match',
              }}
            >
              <TextInput
                variant="outline"
                size="md"
                color="black"
                label="Confirm New Password"
                placeholder="Re-enter your new password"
                className="w-full"
                type="password"
                autoComplete="new-password"
              />
            </FormField>

            {error && (
              <Text size={14} color="red">
                {error}
              </Text>
            )}

            <Button
              variant="default"
              size="md"
              color="forest-green"
              className="w-full"
              type="submit"
              disabled={submitting}
            >
              {submitting ? 'Resetting...' : 'Reset Password'}
            </Button>
          </Form>
        )}

        {pageState === 'invalid' && (
          <Box className="space-y-6 mt-6 p-5">
            <Text size={16} color="black">
              Reset links expire after an hour and can only be used once.
              Request a new email to get a fresh link.
            </Text>
            <Button
              type="button"
              variant="default"
              size="md"
              color="forest-green"
              className="w-full"
              onClick={() => router.push('/forgot-password')}
            >
              Request a new reset email
            </Button>
          </Box>
        )}

        {pageState === 'done' && (
          <Box className="space-y-6 mt-6 p-5">
            <Text size={16} color="black">
              Your password was reset. Sign in with your new password.
            </Text>
            <Button
              type="button"
              variant="default"
              size="md"
              color="forest-green"
              className="w-full"
              onClick={() => router.push('/login')}
            >
              Sign in
            </Button>
          </Box>
        )}
      </MediaCard>
    </Flex>
  );
}
