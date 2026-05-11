
import { useState } from 'react';
import { Card } from '../types';
import { Plus, Trash2, Edit3, Save, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CardEditorProps {
  cards: Card[];
  setCards: (cards: Card[]) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function CardEditor({ cards, setCards, isOpen, onClose }: CardEditorProps) {
  const [newText, setNewText] = useState('');
  const [newCategory, setNewCategory] = useState<Card['category']>('question');

  const addCard = () => {
    if (!newText.trim()) return;
    const newCard: Card = {
      id: Date.now().toString(),
      text: newText,
      category: newCategory
    };
    setCards([...cards, newCard]);
    setNewText('');
  };

  const removeCard = (id: string) => {
    setCards(cards.filter(c => c.id !== id));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-end">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="relative w-full max-w-md h-full bg-white shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b flex items-center justify-between bg-indigo-600 text-white">
              <h2 className="text-xl font-bold">Gestor de Tarjetas</h2>
              <button 
                onClick={onClose} 
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
                id="close-editor-btn"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 bg-slate-50 border-b">
              <label className="block text-sm font-bold text-slate-500 uppercase mb-2">Nueva Tarjeta</label>
              <textarea
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="Escribe la pregunta o reto..."
                className="w-full p-4 rounded-xl border-2 border-slate-200 focus:border-indigo-400 outline-none resize-none h-24 transition-all"
              />
              <div className="mt-4 flex gap-2">
                {(['question', 'challenge', 'bonus'] as Card['category'][]).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setNewCategory(cat)}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border-2 ${
                      newCategory === cat ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-500'
                    }`}
                  >
                    {cat === 'question' ? 'Pregunta' : cat === 'challenge' ? 'Reto' : 'Bono'}
                  </button>
                ))}
              </div>
              <button
                onClick={addCard}
                id="add-card-btn"
                className="mt-4 w-full bg-indigo-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors"
              >
                <Plus size={20} /> Agregar Tarjeta
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cards.map(card => (
                <div key={card.id} className="group p-4 bg-white border-2 border-slate-100 rounded-2xl hover:border-indigo-100 transition-all shadow-sm">
                  <div className="flex justify-between items-start gap-4">
                    <p className="text-slate-700 font-medium">{card.text}</p>
                    <button 
                      onClick={() => removeCard(card.id)}
                      className="text-slate-300 hover:text-red-500 transition-colors p-1"
                      id={`remove-card-${card.id}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                      card.category === 'question' ? 'bg-blue-100 text-blue-600' : 
                      card.category === 'challenge' ? 'bg-orange-100 text-orange-600' : 'bg-emerald-100 text-emerald-600'
                    }`}>
                      {card.category === 'question' ? 'Pregunta' : card.category === 'challenge' ? 'Reto' : 'Bono'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
