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
import { normalizeEmail } from '@/lib/helpers/email';
import { apiRequestPasswordReset } from '@/lib/api/users';

type EmailFormValues = {
  email: string;
};

export default function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit: SubmitHandler<EmailFormValues> = async (data) => {
    const email = normalizeEmail(data.email);
    setSubmitting(true);
    setError(null);
    try {
      const result = await apiRequestPasswordReset(email);
      // The response is the same whether or not the account exists
      if (result.ok) {
        setSubmittedEmail(email);
      } else {
        setError("Couldn't send the reset email. Please try again.");
      }
    } catch {
      setError("Couldn't send the reset email. Please try again.");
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
          {submittedEmail ? 'Check your email' : 'Forgot your password?'}
        </Text>

        {submittedEmail ? (
          <Box className="space-y-8 mt-6 p-5">
            <Text size={16} color="black">
              If <strong className="font-semibold">{submittedEmail}</strong> has
              an account, we&#39;ve sent it a link to reset your password. The
              link works once and expires in an hour.
            </Text>
            <Button
              variant="outline"
              size="md"
              color="forest-green"
              className="w-full mt-4"
              onClick={() => setSubmittedEmail(null)}
            >
              Try another email
            </Button>
            <Text size={12} color="sage-green">
              <a href="/login" className="underline hover:text-forest-green">
                Back to sign in
              </a>
            </Text>
          </Box>
        ) : (
          <Form<EmailFormValues>
            onSubmit={onSubmit}
            options={{
              defaultValues: {
                email: '',
              },
            }}
            className="space-y-8 mt-6 p-5"
          >
            <Text size={16} color="black">
              Enter your email and we&#39;ll send you a link to choose a new
              password.
            </Text>

            <FormField<EmailFormValues>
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
              {submitting ? 'Sending...' : 'Send Reset Link'}
            </Button>

            <Box className="flex flex-col gap-2 text-left mt-4">
              <Text size={12} color="sage-green">
                Remember your password?{' '}
                <a href="/login" className="underline hover:text-forest-green">
                  Sign in
                </a>
              </Text>
            </Box>
          </Form>
        )}
      </MediaCard>
    </Flex>
  );
}
