import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Label text for the input */
  label?: string;
  /** Error message to display below the input */
  error?: string;
}

export default function Input({
  label,
  error,
  id,
  className = '',
  ...props
}: InputProps) {
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <input
        id={id}
        {...props}
        className={`w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          error ? 'border-red-600' : 'border-gray-300'
        } ${className}`}
      />
      {error && <p className="text-red-600 text-sm">{error}</p>}
    </div>
  );
}
