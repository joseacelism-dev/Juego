
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../types';
import { X, Sparkles, Brain, Gift } from 'lucide-react';

interface CardModalProps {
  card: Card | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function CardModal({ card, isOpen, onClose }: CardModalProps) {
  if (!card) return null;

  const getThemeColor = () => {
    switch (card.category) {
      case 'challenge': return 'from-orange-400 to-red-500';
      case 'question': return 'from-blue-400 to-indigo-600';
      case 'bonus': return 'from-emerald-400 to-teal-600';
      default: return 'from-slate-400 to-slate-600';
    }
  };

  const getIcon = () => {
    switch (card.category) {
      case 'challenge': return <Sparkles className="text-white" size={32} />;
      case 'question': return <Brain className="text-white" size={32} />;
      case 'bonus': return <Gift className="text-white" size={32} />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 50 }}
            className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className={`h-32 bg-gradient-to-br ${getThemeColor()} flex items-center justify-center relative`}>
              {getIcon()}
              <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/40 rounded-full text-white transition-colors"
                id="close-card-btn"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-8 text-center">
              <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-bold uppercase tracking-wider mb-4">
                {card.category === 'question' ? 'Pregunta' : card.category === 'challenge' ? 'Reto' : 'Bonificación'}
              </span>
              <h3 className="text-2xl font-bold text-slate-800 leading-tight">
                {card.text}
              </h3>
              
              <button
                id="accept-card-btn"
                onClick={onClose}
                className={`mt-8 w-full py-4 rounded-xl font-bold text-white transition-all transform hover:scale-[1.02] active:scale-95 bg-gradient-to-r ${getThemeColor()} shadow-lg`}
              >
                ¡Acepto el reto!
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
