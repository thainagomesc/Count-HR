import React from 'react';
import logo from '@/assets/logo.svg';

const HeroImage = () => {
  return (
    <div className="flex items-center justify-center">
      <img
        src={logo}
        alt="Count HR logo"
        className="max-w-xs drop-shadow-lg"
        loading="lazy"
      />
    </div>
  );
};

export default HeroImage;
