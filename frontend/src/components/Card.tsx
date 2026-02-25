import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

/**
 * Basic Card component to maintain spacing and shadow consistency.
 */
export const Card: React.FC<CardProps> = ({ 
  children, 
  className = '', 
  onClick, 
  hoverable = false 
}) => {
  return (
    <div 
      onClick={onClick}
      className={`bg-white rounded-xl shadow-md overflow-hidden ${hoverable ? 'hover:shadow-xl transition-shadow cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
