import React, { useState, useEffect, useRef, useCallback } from 'react';
import './AddNumber.scss';

interface AddNumberProps {
  value: number;
  time?: number;
  thousandSign?: boolean;
}

const AddNumber: React.FC<AddNumberProps> = ({ 
  value, 
  time = 2, 
  thousandSign = false 
}) => {
  const [addNum, setAddNum] = useState<string>('0');
  const oldValueRef = useRef<number>(0);
  const animationRef = useRef<NodeJS.Timeout | null>(null);
  const valueRef = useRef(value);
  const timeRef = useRef(time);
  const thousandSignRef = useRef(thousandSign);

  useEffect(() => {
    valueRef.current = value;
    timeRef.current = time;
    thousandSignRef.current = thousandSign;
  }, [value, time, thousandSign]);

  const startAnimation = useCallback(() => {
    if (animationRef.current) {
      clearInterval(animationRef.current);
    }

    const targetValue = valueRef.current - oldValueRef.current;
    const step = (targetValue * 10) / (timeRef.current * 100);
    let current = 0;
    let start = oldValueRef.current;

    animationRef.current = setInterval(() => {
      start += step;
      
      if (start > valueRef.current) {
        if (animationRef.current) {
          clearInterval(animationRef.current);
        }
        start = valueRef.current;
        animationRef.current = null;
      }

      if (current === start) {
        return;
      }

      current = Math.floor(start);
      oldValueRef.current = current;

      if (thousandSignRef.current) {
        setAddNum(current.toString().replace(/(\d)(?=(?:\d{3}[+]?)+$)/g, '$1,'));
      } else {
        setAddNum(current.toString());
      }
    }, 10);
  }, []);

  useEffect(() => {
    oldValueRef.current = 0;
    setAddNum('0');
    startAnimation();
  }, [value, startAnimation]);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        clearInterval(animationRef.current);
      }
    };
  }, []);

  return (
    <span className="num-span" data-time={time} data-value={value}>
      {addNum}
    </span>
  );
};

export default AddNumber;
