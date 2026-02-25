import React from 'react';

interface LoadingProps {
  fullPage?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Standardized Loading Spinner component.
 */
export const Loading: React.FC<LoadingProps> = ({ 
  fullPage = false, 
  size = 'md', 
  className = '' 
}) => {
  const sizes = {
    sm: "h-6 w-6 border-2",
    md: "h-12 w-12 border-4",
    lg: "h-16 w-16 border-4"
  };

  const spinner = (
    <div className={`animate-spin rounded-full border-sport-teal border-t-transparent ${sizes[size]} ${className}`}></div>
  );

  if (fullPage) {
    return (
      <div className="min-h-[50vh] w-full flex items-center justify-center">
        {spinner}
      </div>
    );
  }

  return spinner;
};
