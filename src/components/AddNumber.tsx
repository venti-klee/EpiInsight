import React, { useState, useEffect, useRef } from 'react'
import './addNumber.scss'

interface AddNumberProps {
  value: number
  time?: number
  thousandSign?: boolean
}

const AddNumber: React.FC<AddNumberProps> = ({ value, time = 2, thousandSign = false }) => {
  const [displayValue, setDisplayValue] = useState<number>(0)
  const oldValueRef = useRef<number>(0)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }

    const targetValue = value - oldValueRef.current
    const step = (targetValue * 10) / (time * 100)
    let current = 0
    let start = oldValueRef.current

    intervalRef.current = setInterval(() => {
      start += step
      if (start > value) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
        }
        start = value
        intervalRef.current = null
      }
      if (current === start) {
        return
      }
      current = Math.floor(start)
      oldValueRef.current = current
      setDisplayValue(current)
    }, 10)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [value, time])

  const formatValue = (val: number): string => {
    if (thousandSign) {
      return val.toString().replace(/(\d)(?=(?:\d{3}[+]?)+$)/g, '$1,')
    }
    return val.toString()
  }

  return (
    <span className="num-span" data-time={time} data-value={value}>
      {formatValue(displayValue)}
    </span>
  )
}

export default AddNumber
