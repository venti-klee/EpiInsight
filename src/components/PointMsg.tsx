import React from 'react';
import { CountryData } from '../types';
import './PointMsg.scss';

interface PointMsgProps {
  currentPointData: CountryData;
  position: { x: string; y: string };
  dvColor: string[];
}

const PointMsg: React.FC<PointMsgProps> = ({ 
  currentPointData, 
  position, 
  dvColor 
}) => {
  if (!currentPointData.name) {
    return null;
  }

  return (
    <div 
      className="tag-div" 
      style={{ 
        top: position.y, 
        left: position.x, 
        borderColor: dvColor[0] || '#aaa' 
      }}
    >
      <div className="name">
        <span>{currentPointData.name}</span>
      </div>
      <div className="all">
        累计数：<span>{currentPointData.value?.toLocaleString()}</span>
      </div>
      <div className="cure">
        治愈数：<span>{currentPointData.cureNum?.toLocaleString()}</span>
      </div>
      <div className="die">
        死亡数：<span>{currentPointData.deathNum?.toLocaleString()}</span>
      </div>
    </div>
  );
};

export default PointMsg;
