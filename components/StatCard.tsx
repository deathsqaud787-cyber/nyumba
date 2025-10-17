import React from 'react';

interface StatCardProps {
  title: string;
  value: string;
  Icon: React.ElementType;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, Icon, color }) => {
  return (
    <div className="glass-effect p-6 rounded-xl flex items-center space-x-4">
      <div className={`p-3 rounded-full bg-secondary ${color}`}>
        <Icon className="h-7 w-7" />
      </div>
      <div>
        <p className="text-sm text-text-secondary font-medium">{title}</p>
        <p className="text-2xl font-bold text-text-primary">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
