import React from 'react';
import Text from '../../primitives/Text';
import type { ErrorMessage } from '@/lib/helpers/apiErrors';

type FormErrorProps = {
  error: ErrorMessage | string;
  // Lets an input point at this message with aria-describedby
  id?: string;
  size?: 14 | 16;
  className?: string;
};

/**
 * A red error message that screen readers announce when it appears.
 * Render it only once there's an error, so the announcement fires.
 */
export function FormError({ error, id, size = 14, className }: FormErrorProps) {
  const { message, detail } =
    typeof error === 'string' ? { message: error, detail: undefined } : error;
  return (
    <div role="alert" id={id} className={className}>
      <Text style="regular" size={size} color="red">
        {message}
      </Text>
      {detail && (
        <Text size={12} color="black" className="mt-1">
          {detail}
        </Text>
      )}
    </div>
  );
}
