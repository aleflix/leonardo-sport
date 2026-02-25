import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
  to?: string | number;
  label: string;
  className?: string;
  variant?: 'default' | 'white';
}

/**
 * Reusable BackButton component to ensure UX consistency across the application.
 * Matches the style of the dashboard navigation but is flexible enough for other uses.
 */
export const BackButton = ({ to, label, className = '', variant = 'default' }: BackButtonProps) => {
  const navigate = useNavigate();

  const baseStyles = "flex items-center gap-2 transition-colors group font-medium";
  const variants = {
    default: "text-gray-500 hover:text-sport-teal",
    white: "text-white hover:opacity-80",
  };

  const iconSize = variant === 'white' ? 20 : 18;
  const content = (
    <>
      <ArrowLeft size={iconSize} className="group-hover:-translate-x-1 transition-transform" />
      {label}
    </>
  );

  if (typeof to === 'string') {
    return (
      <Link to={to} className={`${baseStyles} ${variants[variant]} ${className}`}>
        {content}
      </Link>
    );
  }

  return (
    <button
      onClick={() => navigate(-1)}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {content}
    </button>
  );
};
