
import { motion, AnimatePresence } from 'motion/react';
import { SpecialSquare } from '../types';
import { X, ArrowRight, ArrowLeft, Brain, Layers, RotateCcw, UserX, Trophy } from 'lucide-react';

interface SpecialSquareModalProps {
  square: SpecialSquare | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function SpecialSquareModal({ square, isOpen, onClose }: SpecialSquareModalProps) {
  if (!square) return null;

  const getThemeColor = () => {
    switch (square.type) {
      case 'advance': return 'from-emerald-400 to-teal-600';
      case 'back': return 'from-orange-400 to-red-600';
      case 'question': return 'from-blue-400 to-indigo-600';
      case 'card': return 'from-amber-400 to-yellow-600';
      case 'reroll': return 'from-purple-400 to-fuchsia-600';
      case 'skip_turn': return 'from-slate-600 to-slate-800';
      case 'finish': return 'from-yellow-400 to-amber-600';
      default: return 'from-slate-400 to-slate-600';
    }
  };

  const getIcon = () => {
    switch (square.type) {
      case 'advance': return <ArrowRight className="text-white" size={32} />;
      case 'back': return <ArrowLeft className="text-white" size={32} />;
      case 'question': return <Brain className="text-white" size={32} />;
      case 'card': return <Layers className="text-white" size={32} />;
      case 'reroll': return <RotateCcw className="text-white" size={32} />;
      case 'skip_turn': return <UserX className="text-white" size={32} />;
      case 'finish': return <Trophy className="text-white" size={32} />;
      default: return null;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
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
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-8 text-center">
              <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-bold uppercase tracking-wider mb-4">
                {square.title}
              </span>
              <h3 className="text-2xl font-bold text-slate-800 leading-tight">
                {square.message}
              </h3>
              
              <button
                onClick={onClose}
                className={`mt-8 w-full py-4 rounded-xl font-bold text-white transition-all transform hover:scale-[1.02] active:scale-95 bg-gradient-to-r ${getThemeColor()} shadow-lg`}
              >
                ¡Entendido!
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
