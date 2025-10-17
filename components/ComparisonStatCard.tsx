import React from 'react';

interface ComparisonStatCardProps {
  title: string;
  value: string;
  Icon: React.ElementType;
  color: string;
  comparisonValue: string;
  isPositive: boolean;
}

const ArrowUpIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 5v14m0-14l-4 4m4-4l4 4" />
    </svg>
);

const ArrowDownIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 19V5m0 14l-4-4m4 4l4-4" />
    </svg>
);

const ComparisonStatCard: React.FC<ComparisonStatCardProps> = ({ title, value, Icon, color, comparisonValue, isPositive }) => {
  const comparisonColor = isPositive ? 'text-status-green' : 'text-status-red';

  return (
    <div className="glass-effect p-6 rounded-xl flex items-center space-x-4">
      <div className={`p-3 rounded-full bg-secondary ${color}`}>
        <Icon className="h-7 w-7" />
      </div>
      <div>
        <p className="text-sm text-text-secondary font-medium">{title}</p>
        <div className="flex items-baseline space-x-2">
            <p className="text-2xl font-bold text-text-primary">{value}</p>
            <div className={`flex items-center text-sm font-semibold ${comparisonColor}`}>
                {isPositive ? <ArrowUpIcon /> : <ArrowDownIcon />}
                <span>{comparisonValue}</span>
            </div>
        </div>
        <p className="text-xs text-text-secondary">vs. last month</p>
      </div>
    </div>
  );
};

export default ComparisonStatCard;
