import React from 'react';

// Define available button variants
type Variant = 'primary' | 'secondary' | 'danger' | 'outline';
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Button text or content */
  children: React.ReactNode;
  /** Variant of the button */
  variant?: Variant;
}

// Map each variant to its CSS classes
const variantClasses: Record<Variant, string> = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700',
  secondary: 'bg-gray-600 text-white hover:bg-gray-700',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  outline: 'border border-gray-300 text-gray-700 hover:bg-gray-50',
};

export default function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={`px-4 py-2 rounded ${variantClasses[variant]} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${className}`}
    >
      {children}
    </button>
  );
}
