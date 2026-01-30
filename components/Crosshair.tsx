
import React from 'react';

const Crosshair: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-10">
      <div className="w-1 h-1 bg-cyan-400 rounded-full shadow-[0_0_8px_#22d3ee]"></div>
      <div className="absolute w-6 h-px bg-cyan-400/50"></div>
      <div className="absolute h-6 w-px bg-cyan-400/50"></div>
    </div>
  );
};

export default Crosshair;
