import React from 'react'
import './PointMsg.scss'

interface PointMsgProps {
  dvColor: string[]
  position: { x: string; y: string }
  currentPointData: {
    name?: string
    value?: number
    cureNum?: number
    deathNum?: number
  }
}

const PointMsg: React.FC<PointMsgProps> = ({ dvColor, position, currentPointData }) => {
  if (!currentPointData.name) {
    return null
  }

  return (
    <div
      className="tag-div"
      style={{
        top: position.y,
        left: position.x,
        borderColor: dvColor[0],
      }}
    >
      <div className="name">
        <span>{currentPointData.name}</span>
      </div>
      <div className="all">
        累计数：<span>{currentPointData.value}</span>
      </div>
      <div className="cure">
        治愈数：<span>{currentPointData.cureNum}</span>
      </div>
      <div className="die">
        死亡数：<span>{currentPointData.deathNum}</span>
      </div>
    </div>
  )
}

export default PointMsg
