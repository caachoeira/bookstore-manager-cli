import React from 'react';

interface BookStoreLogoProps {
  variant?: 'light' | 'dark' | 'icon';
  size?: number;
}

export const BookStoreIconSvg: React.FC<{ color?: string; size?: number }> = ({
  color = '#111111',
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Vertical spine */}
    <path d="M12 10L17 7V57L12 54V10Z" fill={color} />
    {/* Outer B frame */}
    <path
      d="M21 10H39C46.5 10 52 15.2 52 22C52 26.4 49.5 30 45.8 31.8C50.2 33.6 53 37.6 53 42.5C53 49.8 47.2 55 39.2 55H21V49.5H39C44 49.5 47.4 46.5 47.4 42.3C47.4 38 44 34.8 39 34.8H21V29.5H38.5C43.2 29.5 46.4 26.6 46.4 22.3C46.4 18.2 43.2 15.5 38.5 15.5H21V10Z"
      fill={color}
    />
    {/* Upper book pages */}
    <rect x="23" y="18.5" width="17" height="8" rx="1.2" stroke={color} strokeWidth="2.4" />
    <line x1="25.5" y1="22.5" x2="37.5" y2="22.5" stroke={color} strokeWidth="2" />
    {/* Lower book pages */}
    <rect x="23" y="38" width="18" height="8.5" rx="1.2" stroke={color} strokeWidth="2.4" />
    <line x1="25.5" y1="42.2" x2="38.5" y2="42.2" stroke={color} strokeWidth="2" />
  </svg>
);

export const BookStoreLogo: React.FC<BookStoreLogoProps> = ({
  variant = 'light',
  size = 28,
}) => {
  const isDark = variant === 'dark';
  const mainColor = isDark ? '#ffffff' : '#111111';
  const subColor = isDark ? '#a1a1aa' : '#6b7280';

  if (variant === 'icon') {
    return (
      <div
        style={{
          width: size + 16,
          height: size + 16,
          borderRadius: 12,
          background: '#111111',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <BookStoreIconSvg color="#ffffff" size={size} />
      </div>
    );
  }

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <BookStoreIconSvg color={mainColor} size={size} />
      <span
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 19,
          fontWeight: 600,
          letterSpacing: '-0.5px',
          color: mainColor,
          lineHeight: 1,
        }}
      >
        BookStore{' '}
        <span style={{ fontWeight: 400, color: subColor }}>Manager</span>
      </span>
    </div>
  );
};
