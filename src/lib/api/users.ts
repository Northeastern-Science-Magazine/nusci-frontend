'use server';

import { Roles } from '../types/types';
import { api, ApiResponse } from './api';
import { normalizeEmail } from '@/lib/helpers/email';
import { ProfileData } from '@/app/profile/[emailPrefix]/page';

/**
 * Gets the login status along with the roles of the
 * currently signed in user by hitting the backend API.
 * If there are no roles "[]" the user is not logged in.
 *
 * Should NOT be used clientside anywhere.
 */
type RolesString = {
  roles: string[];
};

export type PublicUser = {
  firstName: string;
  lastName: string;
  pronouns?: string[];
  graduationYear?: number | null;
  major?: string;
  location?: string;
  profileImage?: string;
  bannerImage?: string;
  bio: string;
  email: string;
  phone?: string;
  roles: string[];
  creationTime: string;
  modificationTime: string;
};

const FALLBACK_PROFILE_USER: ProfileData = {
  name: 'Unknown User',
  firstName: '',
  pronouns: '',
  graduationYear: null,
  major: '',
  location: '',
  email: '',
  roles: [],
  avatarUrl: '',
  bannerUrl: '',
  bio: '',
};

function mapRolesToEnum(roleStrings: string[]): Roles[] {
  const validRoles = Object.values(Roles) as string[];
  return roleStrings.filter((role): role is Roles => validRoles.includes(role));
}

function mapPublicUserToProfile(user: PublicUser): ProfileData {
  return {
    name: `${user.firstName} ${user.lastName}`,
    firstName: user.firstName,
    pronouns: user.pronouns?.join(' / ') ?? '',
    graduationYear: user.graduationYear ?? null,
    major: user.major ?? '',
    location: user.location ?? '',
    email: user.email,
    roles: mapRolesToEnum(user.roles),
    avatarUrl: user.profileImage ?? '',
    bannerUrl: user.bannerImage ?? '',
    bio: user.bio,
  };
}

export type BasicUser = {
  name: string;
  email: string;
};

export async function getPublicUserByEmail(
  email: string,
): Promise<ProfileData> {
  try {
    const newEmail = normalizeEmail(email).concat('@northeastern.edu');
    const response = await apiGetPublicUserByEmail(newEmail);

    if (!response.ok) {
      if (process.env.NODE_ENV === 'development') {
        console.warn(
          'Get public user by email endpoint failed, using fallback user',
        );
      }
      return FALLBACK_PROFILE_USER;
    }

    if (response.data) {
      return mapPublicUserToProfile(response.data);
    }

    return FALLBACK_PROFILE_USER;
  } catch (error) {
    console.error('Error fetching public user:', error);
    return FALLBACK_PROFILE_USER;
  }
}

export async function getMyProfile(): Promise<ProfileData> {
  try {
    const response = await apiGetMyProfile();

    if (!response.ok) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('Get my profile endpoint failed, using fallback user');
      }
      return FALLBACK_PROFILE_USER;
    }

    if (response.data) {
      return mapPublicUserToProfile(response.data);
    }

    return FALLBACK_PROFILE_USER;
  } catch (error) {
    console.error('Error fetching my profile:', error);
    return FALLBACK_PROFILE_USER;
  }
}

export type ProfileUpdate = {
  firstName?: string;
  lastName?: string;
  pronouns?: string[];
  graduationYear?: number;
  major?: string;
  location?: string;
  profileImage?: string; // a mediaPath, see lib/helpers/media
  bannerImage?: string; // a mediaPath, see lib/helpers/media
  bio?: string;
  email?: string;
  phone?: string;
};

export async function apiGetUserRoles(): Promise<ApiResponse<RolesString>> {
  return api('GET', '/user/roles');
}

export async function apiGetMyProfile(): Promise<ApiResponse<PublicUser>> {
  return api('GET', '/user/me');
}

export async function apiUpdateMyProfile(
  update: ProfileUpdate,
): Promise<ApiResponse<PublicUser>> {
  return api('PATCH', '/user/me', update);
}

export async function apiChangePassword(data: {
  currentPassword: string;
  newPassword: string;
}): Promise<ApiResponse<{ message: string }>> {
  return api('PATCH', '/user/me/password', data);
}

export async function apiLogin(data: {
  email: string;
  password: string;
}): Promise<ApiResponse<void>> {
  return api('POST', '/user/login', {
    ...data,
    email: normalizeEmail(data.email),
  });
}

/**
 * Looks up the email an invite belongs to. Does not use up the invite.
 */
export async function apiGetInvite(token: string): Promise<
  ApiResponse<{
    email: string;
    // Set when an editor added this person as an author before they signed up
    firstName?: string;
    lastName?: string;
  }>
> {
  return api('GET', `/user/invite?token=${encodeURIComponent(token)}`);
}

/**
 * Creates an account from an invite and logs the new user in.
 * Email and roles come from the invite, so they are not sent.
 */
export async function apiSignup(data: {
  token: string;
  password: string;
  firstName: string;
  lastName: string;
  graduationYear: number;
}): Promise<ApiResponse<{ message: string }>> {
  return api('POST', '/user/signup', data);
}

export async function apiGetPublicUserByEmail(
  email: string,
): Promise<ApiResponse<PublicUser>> {
  return api<PublicUser>(
    'GET',
    `/user/email/${encodeURIComponent(normalizeEmail(email))}`,
  );
}

export async function apiVerifyOTPToken(
  token: string,
): Promise<ApiResponse<void>> {
  return api<void>('POST', `/user/verify-otp?token=${token}`);
}

/**
 * Emails a one-time link if the email belongs to an approved account.
 * The response is the same for every email.
 */
export async function apiRequestOTP(
  email: string,
): Promise<ApiResponse<{ message: string }>> {
  return api<{ message: string }>('POST', '/user/otp', { email });
}

/**
 * Emails a password reset link if the email belongs to an approved account.
 * The response is the same for every email.
 */
export async function apiRequestPasswordReset(
  email: string,
): Promise<ApiResponse<{ message: string }>> {
  return api<{ message: string }>('POST', '/user/forgot-password', {
    email: normalizeEmail(email),
  });
}

/**
 * Sets a new password using the token from a reset link. The link works once.
 */
export async function apiResetPassword(data: {
  token: string;
  newPassword: string;
}): Promise<ApiResponse<{ message: string }>> {
  return api<{ message: string }>('POST', '/user/reset-password', data);
}

export async function apiGetBasicUserList(): Promise<ApiResponse<BasicUser[]>> {
  return api<BasicUser[]>('GET', '/user/list/basic');
}

export type CreatedAuthor = BasicUser & {
  /** false if the account was made but the invite email failed to send */
  invited: boolean;
};

/**
 * Adds an author who has no account yet, so they can be credited on an
 * article right away, and emails them an invite to finish signing up.
 * Admins and editors only. Fails if the email already has an account.
 */
export async function apiCreateAuthor(author: {
  firstName: string;
  lastName: string;
  email: string;
}): Promise<ApiResponse<CreatedAuthor>> {
  return api('POST', '/user/author', {
    ...author,
    email: normalizeEmail(author.email),
  });
}

export type UserRoles = {
  firstName: string;
  lastName: string;
  email: string;
  roles: string[];
};

/**
 * Lists every approved user and their roles. Admins only.
 */
export async function apiGetUserRoleList(): Promise<ApiResponse<UserRoles[]>> {
  return api<UserRoles[]>('GET', '/user/list/roles');
}

/**
 * Replaces another user's roles. Admins only, and never their own.
 */
export async function apiUpdateUserRoles(
  email: string,
  roles: string[],
): Promise<ApiResponse<UserRoles>> {
  return api('PATCH', `/user/roles/${encodeURIComponent(email)}`, { roles });
}

type InviteResult = {
  invited: string[];
  skipped: string[];
  failed: string[];
};

/**
 * Invites each address in `emails` with `roles`; the backend creates a separate one-time signup link per address.
 */
export async function apiInviteUser(
  emails: string[],
  roles: string[],
): Promise<ApiResponse<InviteResult>> {
  return api('POST', '/user/invite', {
    to: Array.from(new Set(emails.map(normalizeEmail))),
    roles,
  });
}
