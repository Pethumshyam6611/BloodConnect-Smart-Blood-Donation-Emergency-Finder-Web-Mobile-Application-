import React from 'react';
import { clsx } from 'clsx';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'glass';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  hoverable = false,
  className,
  ...props
}) => {
  const variants = {
    default: 'bg-white rounded-2xl shadow-elevation2',
    elevated: 'bg-white rounded-2xl shadow-elevation3',
    glass: 'bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl shadow-glass',
  };

  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={clsx(
        variants[variant],
        paddings[padding],
        hoverable && 'transition-shadow hover:shadow-elevation3 cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
