import type { ApiResponse } from '@/lib/api/api';

type ApiFailure = Extract<ApiResponse<unknown>, { ok: false }>;

export type ErrorMessage = {
  message: string;
  // Extra detail for whoever is debugging, shown smaller under the message
  detail?: string;
};

const IS_DEV = process.env.NODE_ENV === 'development';

const UNREACHABLE_MESSAGE =
  "Can't reach the NU Sci server right now. Please try again in a few minutes.";

/**
 * Explains a request that never got a response, e.g. the user is offline.
 * In development the detail says what went wrong.
 */
export function unreachableErrorMessage(e: unknown): ErrorMessage {
  return {
    message: UNREACHABLE_MESSAGE,
    detail: IS_DEV ? String(e) : undefined,
  };
}

/**
 * Explains failures that aren't the user's fault: the backend being
 * unreachable or erroring. Returns null for other failures, which the
 * page explains itself. In development the detail says what went wrong.
 */
export function serverErrorMessage(result: ApiFailure): ErrorMessage | null {
  if (result.status === 0) {
    return {
      message: UNREACHABLE_MESSAGE,
      detail: IS_DEV
        ? `No response from ${process.env.NEXT_PUBLIC_API_URL}. Is the backend running? (${result.error})`
        : undefined,
    };
  }
  if (result.status !== undefined && result.status >= 500) {
    return {
      message:
        'Something went wrong on our end. Please try again in a few minutes, and let the web team know if it keeps happening.',
      detail: IS_DEV
        ? `Error ${result.status}: ${result.error}`
        : `Error ${result.status}`,
    };
  }
  return null;
}
