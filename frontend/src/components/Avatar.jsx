import { useState } from 'react';
import { imageUrl } from '../api/client';

// Shows the stored picture, or initials as a placeholder if there is none (or it fails to load).
export default function Avatar({ employee, src, size = 40 }) {
  const [broken, setBroken] = useState(false);
  const url = src || imageUrl(employee?.profile_picture);
  const initials = `${employee?.first_name?.[0] || ''}${employee?.last_name?.[0] || ''}`.toUpperCase() || '?';
  if (url && !broken) {
    return (
      <img
        src={url}
        alt={`${employee?.first_name || 'Employee'} profile`}
        className="avatar"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        onError={() => setBroken(true)}
      />
    );
  }
  return (
    <span
      className="avatar-placeholder"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      role="img"
      aria-label="No profile picture"
    >
      {initials}
    </span>
  );
}
