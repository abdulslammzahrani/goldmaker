import { useEffect, useRef, useState } from 'react';

interface CountUpNumberProps {
  end: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function CountUpNumber({ 
  end, 
  duration = 1000, 
  decimals = 0, 
  prefix = '', 
  suffix = '',
  className = ''
}: CountUpNumberProps) {
  const [count, setCount] = useState(0);
  // Animate from the value currently shown, not from 0: live prices update every
  // second, and restarting from 0 each time showed wrong numbers most of the time.
  const fromRef = useRef(0);
  const countRef = useRef(0);

  useEffect(() => {
    fromRef.current = countRef.current;
    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const value = fromRef.current + (end - fromRef.current) * easeOutQuart;
      countRef.current = value;
      setCount(value);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration]);

  return (
    <span className={className}>
      {prefix}
      {count.toFixed(decimals)}
      {suffix}
    </span>
  );
}
