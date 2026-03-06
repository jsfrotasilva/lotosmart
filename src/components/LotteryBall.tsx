import { LOTTERY_CONFIGS, LotteryType } from '../types/lottery';

interface LotteryBallProps {
  number: number;
  lottery?: LotteryType;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isHit?: boolean;
  showGlow?: boolean;
}

export default function LotteryBall({ 
  number, 
  lottery = 'megasena', 
  size = 'md',
  isHit = false,
  showGlow = false
}: LotteryBallProps) {
  const config = LOTTERY_CONFIGS[lottery];
  
  // Responsive size classes
  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px] sm:w-7 sm:h-7 sm:text-xs',
    sm: 'w-7 h-7 text-[10px] sm:w-8 sm:h-8 sm:text-xs',
    md: 'w-8 h-8 text-xs sm:w-10 sm:h-10 sm:text-sm',
    lg: 'w-10 h-10 text-sm sm:w-12 sm:h-12 sm:text-base'
  };
  
  const baseStyle = {
    background: isHit 
      ? `linear-gradient(135deg, ${config.color}, ${config.color})` 
      : '#f1f5f9',
    color: isHit ? 'white' : '#374151',
    boxShadow: showGlow && isHit 
      ? `0 0 15px ${config.color}80` 
      : 'none'
  };
  
  return (
    <span
      className={`
        lottery-ball inline-flex items-center justify-center rounded-full font-bold
        flex-shrink-0 transition-all duration-200
        ${sizeClasses[size]}
        ${isHit ? 'scale-105' : ''}
      `}
      style={baseStyle}
    >
      {String(number).padStart(2, '0')}
    </span>
  );
}
