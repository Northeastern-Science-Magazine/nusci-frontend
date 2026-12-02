'use server';

import { cookies } from 'next/headers';
import applySetCookieHeaders from '../helpers/applyGetSetCookie';

export type ApiResponse<T> =
  | {
      ok: true;
      data: T;
      headers?: Response['headers'];
      setCookieHeaders?: string[];
    }
  | {
      ok: false;
      error: string;
      // The HTTP status, or 0 when the backend didn't respond at all
      status?: number;
      headers?: Response['headers'];
      setCookieHeaders?: string[];
    };

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export async function api<T>(
  method: HttpMethod,
  endpoint: string,
  body?: any,
  isFormData?: boolean,
): Promise<ApiResponse<T>> {
  try {
    const cookieStore = await cookies();
    const cookieString = cookieStore.toString();

    const headers: HeadersInit = {};
    if (!isFormData) headers['Content-Type'] = 'application/json';
    if (cookieString) headers['Cookie'] = cookieString;

    const options: RequestInit = {
      method,
      headers,
      credentials: 'include',
      cache: 'no-store',
      body: isFormData ? body : body ? JSON.stringify(body) : undefined,
    };

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`,
      options,
    );
    const rawText = await res.text();

    let parsed: any = rawText;
    try {
      parsed = JSON.parse(rawText);
    } catch {}

    // Extract Set-Cookie headers from the response and mirror them to the browser
    applySetCookieHeaders(res.headers, cookieStore);
    const setCookieHeaders =
      typeof (res.headers as any).getSetCookie === 'function'
        ? ((res.headers as any).getSetCookie() as string[])
        : undefined;

    if (!res.ok) {
      const message =
        typeof parsed === 'string'
          ? parsed
          : parsed?.message || parsed?.error || 'Request failed';

      return {
        ok: false,
        error: message,
        status: res.status,
        headers: res.headers,
        setCookieHeaders,
      };
    }

    return {
      ok: true,
      data: parsed as T,
      headers: res.headers,
      setCookieHeaders,
    };
  } catch (e) {
    // Usually the backend is down or unreachable. The cause says why, e.g. ECONNREFUSED.
    const cause = (e as { cause?: { code?: string } })?.cause?.code;
    const message = e instanceof Error ? e.message : 'Unknown error';
    return {
      ok: false,
      error: cause ? `${message} (${cause})` : message,
      status: 0,
    };
  }
}
