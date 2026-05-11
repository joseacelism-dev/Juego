
import { motion, AnimatePresence } from 'motion/react';
import React, { useEffect, useState, useRef } from 'react';
import { Player } from '../types';
import { boardPositions } from '../constants';
import { ImageOff, UploadCloud, Copy, Check } from 'lucide-react';

interface BoardProps {
  players: Player[];
  imageSrc: string | null;
  showIndices?: boolean;
  isRecording?: boolean;
  onPointAdded?: (point: { x: number, y: number }) => void;
  recordedPath?: { x: number, y: number }[];
  isLoading?: boolean;
  onImageUpload?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function Board({ 
  players, 
  imageSrc, 
  showIndices = false,
  isRecording = false,
  onPointAdded,
  recordedPath = [],
  isLoading = false,
  onImageUpload
}: BoardProps) {
  const [hasError, setHasError] = useState(false);
  const [lastClickedPoint, setLastClickedPoint] = useState<{ x: number, y: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);

  // Reset error when a new image is provided
  useEffect(() => {
    if (imageSrc) setHasError(false);
  }, [imageSrc]);

  const handleBoardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!boardRef.current) return;
    
    const rect = boardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    const point = { 
      x: Math.round(x * 10) / 10, 
      y: Math.round(y * 10) / 10 
    };
    
    if (isRecording && onPointAdded) {
      onPointAdded(point);
    } else {
      setLastClickedPoint(point);
      setCopied(true);
      
      // Copy to clipboard formatted for constants.ts
      const text = `{ x: ${point.x}, y: ${point.y} },`;
      navigator.clipboard.writeText(text).catch(() => {
        console.error('Failed to copy to clipboard');
      });

      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="relative w-full aspect-square bg-slate-100 rounded-[2.5rem] md:rounded-[4rem] overflow-hidden border-8 border-white flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Verificando tablero...</p>
      </div>
    );
  }

  return (
    <div 
      ref={boardRef}
      onClick={handleBoardClick}
      className="relative w-full aspect-square bg-slate-200 rounded-[2.5rem] md:rounded-[4rem] overflow-hidden shadow-2xl border-8 border-white flex items-center justify-center cursor-crosshair"
    >
      {/* Background Image */}
      {imageSrc && !hasError ? (
        <img 
          src={imageSrc} 
          alt="Tablero de Juego" 
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="flex flex-col items-center justify-center p-12 text-center text-slate-500 gap-6 bg-slate-100 absolute inset-0">
          <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-400">
            {hasError ? <ImageOff size={48} /> : <UploadCloud size={48} />}
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-black text-slate-800">
              {hasError ? 'Error al cargar imagen' : 'Tablero no cargado'}
            </h3>
            <p className="text-sm font-bold max-w-[280px]">
              {hasError 
                ? "No se pudo cargar la imagen. Asegúrate de que el archivo sea una imagen válida."
                : "Para comenzar el juego, necesitas subir una imagen de un tablero."}
            </p>
          </div>
          
          {onImageUpload && (
            <label className="flex items-center justify-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-2xl cursor-pointer hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95 group">
              <input type="file" onChange={onImageUpload} accept="image/*" className="hidden" />
              <UploadCloud size={20} className="group-hover:bounce" />
              <span className="text-sm font-black uppercase tracking-widest">Subir Tablero</span>
            </label>
          )}

          <p className="text-[10px] uppercase tracking-[0.3em] font-black opacity-20 mt-4 text-center px-4">
            TABLERO DE JUEGO: ¿CUÁL ES NUESTRO DESTINO?
            <br />
            <span className="normal-case opacity-60">Herramientas para emprender un viaje hacia el bienestar comunitario</span>
          </p>
        </div>
      )}

      {/* Path Debugger / Indices Guide */}
      {showIndices && (
        <div className="absolute inset-0 pointer-events-none z-30">
          {boardPositions.map((point, i) => (
            <div 
              key={i} 
              className="absolute w-7 h-7 rounded-full bg-indigo-600 border-2 border-white flex items-center justify-center text-[11px] font-black text-white shadow-xl"
              style={{ 
                left: `${point.x}%`, 
                top: `${point.y}%`, 
                transform: 'translate(-50%, -50%)' 
              }}
            >
              {i}
            </div>
          ))}
        </div>
      )}

      {/* Recording Path Guide */}
      {isRecording && (
        <div className="absolute inset-0 pointer-events-none z-30">
          {recordedPath.map((point, i) => (
            <div 
              key={i} 
              className="absolute w-6 h-6 rounded-full bg-red-500 border-2 border-white flex items-center justify-center text-[10px] font-black text-white shadow-lg animate-in zoom-in duration-300"
              style={{ 
                left: `${point.x}%`, 
                top: `${point.y}%`, 
                transform: 'translate(-50%, -50%)' 
              }}
            >
              {i === 0 ? 'START' : i}
            </div>
          ))}
        </div>
      )}

      {/* Players */}
      {players.map((player) => {
        const point = boardPositions[Math.min(player.position, boardPositions.length - 1)];
        
        // Offset for multiple players on same tile
        const offset = {
          x: ((player.id - 1) % 2 === 0 ? -1.8 : 1.8),
          y: (player.id <= 2 ? -1.8 : (player.id === 5 ? 0 : 1.8))
        };

        return (
          <motion.div
            key={player.id}
            initial={false}
            animate={{ 
              left: `${point.x + offset.x}%`, 
              top: `${point.y + offset.y}%` 
            }}
            transition={{ type: 'spring', damping: 25, stiffness: 120 }}
            className="absolute z-10 w-7 h-7 md:w-10 md:h-10 rounded-full border-2 md:border-4 border-white shadow-xl flex items-center justify-center text-[10px] md:text-xs font-black text-white overflow-hidden pointer-events-none transition-shadow"
            style={{ 
              backgroundColor: player.color,
              transform: 'translate(-50%, -50%)',
              boxShadow: `0 0 15px ${player.color}44`
            }}
          >
            P{player.id}
          </motion.div>
        );
      })}

      {/* Calibration Overlay */}
      <AnimatePresence>
        {lastClickedPoint && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md px-6 py-4 rounded-[2rem] shadow-2xl border border-indigo-100 flex flex-col gap-3 z-50 transition-colors pointer-events-auto"
          >
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-1">Coordenada Capturada</span>
                <code className="text-sm font-black text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                  {`{ x: ${lastClickedPoint.x}, y: ${lastClickedPoint.y} },`}
                </code>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(`{ x: ${lastClickedPoint.x}, y: ${lastClickedPoint.y} },`);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className={`p-3 rounded-xl transition-all pointer-events-auto ${copied ? 'bg-green-500 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'}`}
              >
                {copied ? <Check size={20} /> : <Copy size={20} />}
              </button>
            </div>
            <p className="text-[9px] text-slate-500 font-bold max-w-[240px] leading-relaxed text-center italic">
              Pega esta línea en <code className="text-indigo-600 font-mono">src/constants.ts</code> dentro del arreglo <code className="text-indigo-600 font-mono">boardPositions</code>.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Visual Indicator of last click */}
      {lastClickedPoint && (
        <motion.div
          key={`${lastClickedPoint.x}-${lastClickedPoint.y}`}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="absolute w-6 h-6 border-2 border-white bg-indigo-500 rounded-full shadow-lg z-40 pointer-events-none"
          style={{ 
            left: `${lastClickedPoint.x}%`, 
            top: `${lastClickedPoint.y}%`,
            transform: 'translate(-50%, -50%)'
          }}
        />
      )}
    </div>
  );
}

