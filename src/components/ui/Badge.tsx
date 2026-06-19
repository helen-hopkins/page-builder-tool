import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  color?: 'indigo' | 'green' | 'orange' | 'gray' | 'blue';
}

const colorMap: Record<string, string> = {
  indigo: 'bg-indigo-100 text-indigo-700',
  green: 'bg-green-100 text-green-700',
  orange: 'bg-orange-100 text-orange-700',
  gray: 'bg-gray-100 text-gray-600',
  blue: 'bg-blue-100 text-blue-700',
};

const categoryColorMap: Record<string, string> = {
  Hero: 'indigo',
  Content: 'blue',
  Process: 'green',
  'Social proof': 'orange',
};

export function Badge({ children, color }: BadgeProps) {
  const resolvedColor = color ?? (categoryColorMap[String(children)] ?? 'gray');
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${colorMap[resolvedColor]}`}>
      {children}
    </span>
  );
}
