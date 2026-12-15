import { notFound } from 'next/navigation';
import { apiGetMyProfile } from '@/lib/api/users';
import { getPitchSettings } from '@/lib/api/pitch';
import { Roles } from '@/lib/types/types';
import PitchRecipientForm from './PitchRecipientForm';
import { FormError } from '@/design-system/components/FormError';

export default async function PitchSettingsPage() {
  const profile = await apiGetMyProfile();

  if (!profile.ok || !profile.data.roles.includes(Roles.Admin)) {
    notFound();
  }

  const settings = await getPitchSettings();

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-semibold">Article pitch recipients</h1>

      <p className="mt-3 text-gray-600">
        Choose who receives article pitches submitted through the website.
        Select at least one recipient.
      </p>

      {settings.ok ? (
        <PitchRecipientForm
          recipients={settings.eligibleRecipients}
          initialRecipientIds={settings.recipientIds}
        />
      ) : (
        <FormError
          error={`Unable to load pitch settings: ${settings.error}`}
          className="mt-6"
        />
      )}
    </main>
  );
}
