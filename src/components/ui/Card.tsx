import React from 'react';

interface CardProps {
  selected?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'button';
}

export function Card({ selected, onClick, children, className = '', as: Tag = 'div' }: CardProps) {
  const base = 'rounded-lg border p-4 transition-all';
  const selectedCls = selected
    ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-400'
    : 'border-gray-200 bg-white hover:border-indigo-300 hover:shadow-sm';
  const clickable = onClick ? 'cursor-pointer' : '';

  return (
    <Tag
      className={`${base} ${selectedCls} ${clickable} ${className}`}
      onClick={onClick}
      type={Tag === 'button' ? 'button' : undefined}
    >
      {children}
    </Tag>
  );
}
