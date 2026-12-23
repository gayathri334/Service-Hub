import React from 'react';
import * as Icons from 'lucide-react';

export const IconRenderer = ({ name, className = 'w-5 h-5', fallback = 'Tool' }) => {
  const IconComponent = Icons[name] || Icons[fallback] || Icons.Wrench;
  return <IconComponent className={className} />;
};

export default IconRenderer;
