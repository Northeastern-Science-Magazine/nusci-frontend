import type { ApiResponse } from '@/lib/api/api';

type ApiFailure = Extract<ApiResponse<unknown>, { ok: false }>;

export type ErrorMessage = {
  message: string;
  // Extra detail for whoever is debugging, shown smaller under the message
  detail?: string;
};

const IS_DEV = process.env.NODE_ENV === 'development';

/**
 * Explains failures that aren't the user's fault: the backend being
 * unreachable or erroring. Returns null for other failures, which the
 * page explains itself. In development the detail says what went wrong.
 */
export function serverErrorMessage(result: ApiFailure): ErrorMessage | null {
  if (result.status === 0) {
    return {
      message:
        "Can't reach the NU Sci server right now. Please try again in a few minutes.",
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
