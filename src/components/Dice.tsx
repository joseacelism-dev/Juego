
import { motion, useAnimation } from 'motion/react';
import { useEffect } from 'react';
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6 } from 'lucide-react';

interface DiceProps {
  onRoll?: (value: number) => void;
  isRolling: boolean;
  currentValue: number;
}

export default function Dice({ onRoll, isRolling, currentValue }: DiceProps) {
  const controls = useAnimation();

  useEffect(() => {
    if (isRolling) {
      controls.start({
        rotate: [0, 90, 180, 270, 360],
        scale: [1, 1.2, 1],
        transition: { duration: 0.5, ease: "easeInOut" }
      });
    }
  }, [isRolling, controls]);

  const handleRoll = () => {
    if (isRolling || !onRoll) return;
    const newValue = Math.floor(Math.random() * 6) + 1;
    onRoll(newValue);
  };

  const renderIcon = () => {
    switch (currentValue) {
      case 1: return <Dice1 size={64} />;
      case 2: return <Dice2 size={64} />;
      case 3: return <Dice3 size={64} />;
      case 4: return <Dice4 size={64} />;
      case 5: return <Dice5 size={64} />;
      case 6: return <Dice6 size={64} />;
      default: return <Dice1 size={64} />;
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        animate={controls}
        onClick={handleRoll}
        className={`bg-white p-6 rounded-3xl shadow-xl border-4 ${
          isRolling ? 'border-indigo-200 cursor-default' : 'border-indigo-500 cursor-pointer hover:scale-105 active:scale-95'
        } text-indigo-600 transition-all`}
      >
        {renderIcon()}
      </motion.div>
    </div>
  );
}
