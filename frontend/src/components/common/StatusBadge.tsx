import React from 'react';
import { ApplicationStatus } from '../../types';

interface StatusBadgeProps {
  status: ApplicationStatus;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStatusConfig = (status: ApplicationStatus) => {
    switch (status) {
      case 'applied':
        return { label: 'Applied', className: 'status-applied' };
      case 'test-assigned':
        return { label: 'Test Assigned', className: 'status-test-assigned' };
      case 'interview-scheduled':
        return { label: 'Interview Scheduled', className: 'status-interview-scheduled' };
      case 'rejected':
        return { label: 'Rejected', className: 'status-rejected' };
      case 'selected':
        return { label: 'Selected', className: 'status-selected' };
      default:
        return { label: status, className: 'status-default' };
    }
  };

  const { label, className } = getStatusConfig(status);

  return (
    <span className={`status-badge ${className}`}>
      {label}
    </span>
  );
};

export default StatusBadge;