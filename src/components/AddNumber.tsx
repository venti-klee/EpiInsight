import React, { useState, useEffect, useRef } from 'react';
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

  const startAnimation = useRef(() => {
    if (animationRef.current) {
      clearInterval(animationRef.current);
    }

    const targetValue = value - oldValueRef.current;
    const step = (targetValue * 10) / (time * 100);
    let current = 0;
    let start = oldValueRef.current;

    animationRef.current = setInterval(() => {
      start += step;
      
      if (start > value) {
        if (animationRef.current) {
          clearInterval(animationRef.current);
        }
        start = value;
        animationRef.current = null;
      }

      if (current === start) {
        return;
      }

      current = Math.floor(start);
      oldValueRef.current = current;

      if (thousandSign) {
        setAddNum(current.toString().replace(/(\d)(?=(?:\d{3}[+]?)+$)/g, '$1,'));
      } else {
        setAddNum(current.toString());
      }
    }, 10);
  });

  useEffect(() => {
    oldValueRef.current = 0;
    setAddNum('0');
    startAnimation.current();
  }, [value, time, thousandSign]);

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
