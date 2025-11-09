import React from 'react';

const Logo = ({
  showTagline = true,
  className = '',
  titleClassName = 'text-2xl font-bold text-cyan-500',
  taglineClassName = 'text-xs text-gray-500 dark:text-gray-400 mt-1',
  alignment = 'start'
}) => {
  const alignmentClass =
    alignment === 'center' ? 'items-center text-center' : 'items-start text-left';

  return (
    <div className={`flex flex-col ${alignmentClass} ${className}`}>
      <span className={titleClassName}>Count HR</span>
      {showTagline && (
        <span className={taglineClassName}>Desempenho de Pessoas</span>
      )}
    </div>
  );
};

export default Logo;
