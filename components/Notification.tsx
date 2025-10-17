import React from 'react';

interface NotificationProps {
  message: string;
}

const Notification: React.FC<NotificationProps> = ({ message }) => {
  return (
    <div className="absolute top-5 right-5 bg-accent text-primary font-semibold py-2 px-4 rounded-lg shadow-lg animate-fade-in-out z-50">
      {message}
    </div>
  );
};

export default Notification;
