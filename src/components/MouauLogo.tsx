import React from 'react';

interface MouauLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MouauLogoProps['size']>, string> = {
  sm: 'w-7 h-7 rounded-lg p-0.5',
  md: 'w-8 h-8 rounded-lg p-0.5',
  lg: 'w-9 h-9 rounded-xl p-0.5',
};

export const MouauLogo: React.FC<MouauLogoProps> = ({ size = 'md', className = '' }) => {
  return (
    <span
      className={`inline-flex items-center justify-center bg-white border border-[#D4ECDC] shadow-2xs shrink-0 overflow-hidden ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src="/assets/mouau-logo.jpg"
        alt="MOUAU Logo"
        className="w-full h-full object-contain"
        decoding="async"
      />
    </span>
  );
};
