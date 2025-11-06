import React from 'react';

const Card = ({ children, className = '', onClick, hover = false }) => {
  const hoverClasses = hover ? 'hover:shadow-2xl hover:-translate-y-2 cursor-pointer' : '';
  
  return (
    <div 
      onClick={onClick}
      className={`bg-white rounded-2xl shadow-lg p-6 transition-all duration-300 ${hoverClasses} ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
