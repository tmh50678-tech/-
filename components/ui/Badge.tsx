import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  color: string;
}

const Badge: React.FC<BadgeProps> = ({ children, color }) => {
  return (
    <span className={`px-3 py-1 text-sm font-semibold rounded-full ${color}`}>
      {children}
    </span>
  );
};

export default Badge;