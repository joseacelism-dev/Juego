/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings, 
  RotateCcw, 
  Trophy, 
  UserCircle2, 
  ArrowRight, 
  Dices, 
  Trash2, 
  Copy, 
  Layers, 
  Brain,
  Wrench,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  MapPin,
  UploadCloud
} from 'lucide-react';
import { Player, Card, GameStatus, SpecialSquare } from './types';
import { INITIAL_PLAYERS, INITIAL_CARDS, BOARD_SIZE, specialSquares } from './constants';
import Board from './components/Board';
import Dice from './components/Dice';
import CardModal from './components/CardModal';
import SpecialSquareModal from './components/SpecialSquareModal';
import CardEditor from './components/CardEditor';
import { saveImageToDB, loadImageFromDB, deleteImageFromDB } from './lib/storage';

export default function App() {
  const [players, setPlayers] = useState<Player[]>(INITIAL_PLAYERS);
  const [currentTurn, setCurrentTurn] = useState(0); 
  const [cards, setCards] = useState<Card[]>(INITIAL_CARDS);
  const [isRolling, setIsRolling] = useState(false);
  const [lastDiceValue, setLastDiceValue] = useState(1);
  const [status, setStatus] = useState<GameStatus>('instructions_open');
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [activeSpecialSquare, setActiveSpecialSquare] = useState<SpecialSquare | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [boardImage, setBoardImage] = useState<string | null>(null);
  const [showIndices, setShowIndices] = useState(false);
  const [isRecordingPath, setIsRecordingPath] = useState(false);
  const [recordedPositions, setRecordedPositions] = useState<{ x: number, y: number }[]>([]);
  const [testSquare, setTestSquare] = useState<number>(0);
  const [isTeacherMode, setIsTeacherMode] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  // Load image from IndexedDB on startup
  useEffect(() => {
    const init = async () => {
      try {
        const savedImage = await loadImageFromDB();
        if (savedImage) {
          setBoardImage(savedImage);
        }
      } catch (err) {
        console.error("Error loading image from DB", err);
      } finally {
        setIsInitializing(false);
      }
    };
    init();
  }, []);

  const currentPlayer = players[currentTurn];

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        setBoardImage(base64String);
        try {
          await saveImageToDB(base64String);
        } catch (err) {
          console.error("Error saving image to DB", err);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeBoardImage = async () => {
    setBoardImage(null);
    try {
      await deleteImageFromDB();
    } catch (err) {
      console.error("Error deleting image from DB", err);
    }
  };

  const handleDiceRoll = useCallback(async (value: number) => {
    if (isRolling || status === 'finished') return;

    // Check if player should skip this turn
    if (currentPlayer.skipNextTurn) {
      const updatedPlayers = [...players];
      updatedPlayers[currentTurn] = { ...currentPlayer, skipNextTurn: false };
      setPlayers(updatedPlayers);
      
      // Show some feedback maybe? For now just skip
      setCurrentTurn((prev) => (prev + 1) % players.length);
      return;
    }

    setIsRolling(true);
    setLastDiceValue(value);
    
    setTimeout(() => {
      movePlayer(value);
    }, 600);
  }, [players, currentTurn, isRolling, status, currentPlayer]);

  const triggerRoll = () => {
    if (isRolling || status === 'finished') return;
    const value = Math.floor(Math.random() * 6) + 1;
    handleDiceRoll(value);
  };

  const movePlayer = (steps: number) => {
    const updatedPlayers = [...players];
    const player = { ...updatedPlayers[currentTurn] };
    
    let newPosition = player.position + steps;
    if (newPosition >= BOARD_SIZE - 1) {
      newPosition = BOARD_SIZE - 1; // Last index is Meta
    } else if (newPosition < 0) {
      newPosition = 0;
    }
    
    player.position = newPosition;
    updatedPlayers[currentTurn] = player;
    setPlayers(updatedPlayers);
    setIsRolling(false);

    // Check for special squares
    if (specialSquares[newPosition]) {
      const square = specialSquares[newPosition];
      setActiveSpecialSquare(square);
      setStatus('special_square_open');
      
      // If it's the finish square, set winner immediately
      if (square.type === 'finish') {
        player.isWinner = true;
        setPlayers(updatedPlayers);
      }
      return;
    }

    // Default card fallback (legacy)
    const cardTiles = [7, 19, 29, 31]; 
    if (cardTiles.includes(newPosition)) {
      const randomCard = cards[Math.floor(Math.random() * cards.length)];
      setSelectedCard(randomCard);
      setStatus('card_open');
    } else if (!player.isWinner) {
      setTimeout(() => {
        setCurrentTurn((prev) => (prev + 1) % players.length);
      }, 500);
    }
  };

  const closeSpecialSquare = () => {
    if (!activeSpecialSquare) return;

    const squareType = activeSpecialSquare.type;
    const moveAmount = activeSpecialSquare.move || 0;

    setActiveSpecialSquare(null);

    if (squareType === 'finish') {
      setStatus('finished');
      return;
    }

    setStatus('playing');

    if (squareType === 'advance' || squareType === 'back') {
      movePlayer(moveAmount); // Recursive move
      return;
    }

    if (squareType === 'card') {
      const randomCard = cards[Math.floor(Math.random() * cards.length)];
      setSelectedCard(randomCard);
      setStatus('card_open');
      return;
    }

    if (squareType === 'reroll') {
      // Don't change turn, just stay in 'playing' status
      return;
    }

    if (squareType === 'skip_turn') {
      const updatedPlayers = [...players];
      updatedPlayers[currentTurn] = { ...players[currentTurn], skipNextTurn: true };
      setPlayers(updatedPlayers);
      setCurrentTurn((prev) => (prev + 1) % players.length);
      return;
    }

    // if question or other
    setCurrentTurn((prev) => (prev + 1) % players.length);
  };

  const closeCard = () => {
    setStatus('playing');
    setSelectedCard(null);
    setCurrentTurn((prev) => (prev + 1) % players.length);
  };

  const resetGame = () => {
    setPlayers(INITIAL_PLAYERS.map(p => ({ ...p, position: 0, isWinner: false })));
    setCurrentTurn(0);
    setStatus('playing');
    setLastDiceValue(1);
    setSelectedCard(null);
  };

  const handlePointAdded = (point: { x: number, y: number }) => {
    setRecordedPositions(prev => [...prev, point]);
  };

  const clearRecordedPath = () => {
    setRecordedPositions([]);
  };

  const copyRecordedPath = () => {
    const formatted = `export const boardPositions: Point[] = [\n` + 
      recordedPositions.map((p, i) => `  { x: ${p.x.toFixed(1)}, y: ${p.y.toFixed(1)} }, // ${i}${i === 0 ? ': Inicio' : i === recordedPositions.length - 1 ? ': Meta' : ''}`).join('\n') +
      `\n];`;
    navigator.clipboard.writeText(formatted);
  };

  const jumpToSquare = () => {
    if (status === 'finished') return;
    const squareIndex = Math.max(0, Math.min(BOARD_SIZE - 1, testSquare));
    
    const updatedPlayers = [...players];
    const player = { ...updatedPlayers[currentTurn] };
    player.position = squareIndex;
    updatedPlayers[currentTurn] = player;
    setPlayers(updatedPlayers);

    // Check for special squares at this new position
    if (specialSquares[squareIndex]) {
      const square = specialSquares[squareIndex];
      setActiveSpecialSquare(square);
      setStatus('special_square_open');
      
      if (square.type === 'finish') {
        player.isWinner = true;
        setPlayers(updatedPlayers);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="w-full mx-auto h-screen flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Area: The Board (70% width on desktop) */}
        <div className="w-full md:w-[70%] p-4 md:p-8 flex items-center justify-center bg-slate-100 overflow-auto">
          <div className="w-full max-w-[850px] max-h-[850px] aspect-square">
            <Board 
              players={players} 
              imageSrc={boardImage} 
              showIndices={showIndices} 
              isRecording={isRecordingPath}
              recordedPath={recordedPositions}
              onPointAdded={handlePointAdded}
              isLoading={isInitializing}
              onImageUpload={handleImageUpload}
            />
          </div>
        </div>

        {/* Right Area: Control Panel (30% width on desktop) */}
        <aside className="w-full md:w-[30%] bg-white border-l border-slate-200 shadow-2xl z-10 flex flex-col">
          {/* 1. Encabezado */}
          <div className="p-8 border-b border-slate-100 bg-indigo-600 text-white">
            <h1 className="text-2xl font-black tracking-tight">TABLERO DE JUEGO</h1>
            <p className="text-indigo-100 text-[9px] font-bold uppercase tracking-wider mt-1 whitespace-pre-line">
              ¿CUÁL ES NUESTRO DESTINO?{"\n"}
              <span className="normal-case opacity-90">Herramientas para emprender un viaje hacia el bienestar comunitario</span>
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-6 flex flex-col items-center">
            {/* 2. Sección Turno Actual */}
            <section className="w-full">
              <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Turno Actual</h2>
              <div 
                className="p-6 rounded-3xl border-2 transition-all flex items-center gap-4 shadow-sm"
                style={{ borderColor: currentPlayer.color, backgroundColor: `${currentPlayer.color}08` }}
              >
                <div className="w-12 h-12 rounded-full border-4 border-white shadow-md flex items-center justify-center text-white text-xl font-black" style={{ backgroundColor: currentPlayer.color }}>
                  {currentPlayer.id}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-800">{currentPlayer.name}</h3>
                  <p className="text-xs font-bold text-slate-500 uppercase">Posición: {currentPlayer.position}</p>
                </div>
              </div>
            </section>

            {/* 3. Botón Principal Lanzar Dado */}
            <button
              onClick={triggerRoll}
              disabled={isRolling || status === 'finished'}
              className="w-[88%] mt-[24px] mb-[20px] h-[68px] bg-indigo-600 text-white rounded-2xl font-black text-xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1"
            >
              <Dices size={24} />
              {isRolling ? 'LANZANDO...' : 'LANZAR DADO'}
            </button>

            {/* 4. Resultado del Dado */}
            <section className="flex flex-col items-center justify-center w-full">
              <Dice isRolling={isRolling} currentValue={lastDiceValue} onRoll={handleDiceRoll} />
              <div className="h-6 flex items-center justify-center mt-2">
                {!isRolling && lastDiceValue > 0 && status !== 'finished' && (
                  <motion.span 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="text-indigo-600 font-black text-sm uppercase tracking-wider"
                  >
                    ¡Lanzaste un {lastDiceValue}!
                  </motion.span>
                )}
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Resultado del dado</p>
            </section>

            {/* 5. Botones Tarjetas y Reiniciar */}
            <div className="grid grid-cols-2 gap-3 w-full pt-4">
              <button
                onClick={() => setIsEditorOpen(true)}
                className="flex flex-col items-center justify-center gap-2 bg-white p-4 rounded-2xl shadow-sm border border-slate-200 text-slate-600 font-bold hover:bg-slate-100 transition-all active:scale-95"
              >
                <Layers size={20} /> <span className="text-[10px] uppercase font-black">Tarjetas</span>
              </button>
              <button
                onClick={resetGame}
                className="flex flex-col items-center justify-center gap-2 bg-white p-4 rounded-2xl shadow-sm border border-slate-200 text-red-500 font-bold hover:bg-red-50 hover:border-red-100 transition-all active:scale-95"
              >
                <RotateCcw size={20} /> <span className="text-[10px] uppercase font-black">Reiniciar</span>
              </button>
            </div>

            {/* Herramientas del Docente Toggle */}
            <div className="w-full pt-6 border-t border-slate-100 mt-2">
              <button
                onClick={() => setIsTeacherMode(!isTeacherMode)}
                className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl border-2 transition-all font-black uppercase tracking-widest text-xs ${
                  isTeacherMode 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm' 
                  : 'bg-white border-slate-100 text-slate-400 hover:bg-slate-50 hover:text-slate-600'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Wrench size={18} className={isTeacherMode ? 'animate-bounce' : ''} />
                  <span>Herramientas del Docente</span>
                </div>
                {isTeacherMode ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
            </div>

            <AnimatePresence>
              {isTeacherMode && (
                <motion.div 
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  className="w-full space-y-4 overflow-hidden"
                >
                  <div className="bg-indigo-50/50 p-6 rounded-[2rem] border-2 border-indigo-100 space-y-6">
                    
                    {/* 1 & 2. Subir / Cambiar Tablero */}
                    <div className="space-y-3">
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Gestión del Tablero</p>
                      <label className="flex items-center justify-center gap-3 bg-white border-2 border-indigo-200 border-dashed p-5 rounded-2xl cursor-pointer hover:bg-indigo-50 transition-all group">
                        <input type="file" onChange={handleImageUpload} accept="image/*" className="hidden" />
                        <div className="flex items-center gap-2">
                          <UploadCloud size={18} className="text-indigo-600" />
                          <span className="text-indigo-600 text-[10px] font-black uppercase tracking-widest">
                            {boardImage ? 'Cambiar Tablero' : 'Subir Tablero'}
                          </span>
                        </div>
                      </label>

                      {/* 3. Eliminar Tablero */}
                      {boardImage && (
                        <button
                          onClick={removeBoardImage}
                          className="w-full flex items-center justify-center gap-2 py-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-colors text-[9px] font-black uppercase tracking-widest border border-red-100"
                        >
                          <Trash2 size={14} /> Eliminar tablero guardado
                        </button>
                      )}
                    </div>

                    {/* 4. Grabar Recorrido */}
                    <div className="space-y-3">
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Configuración de Casillas</p>
                      <button
                        onClick={() => {
                          const newState = !isRecordingPath;
                          setIsRecordingPath(newState);
                          if (newState) setShowIndices(false);
                        }}
                        className={`w-full flex items-center justify-center gap-3 p-4 rounded-xl shadow-sm border-2 font-bold transition-all active:scale-95 ${
                          isRecordingPath 
                          ? 'bg-red-600 border-red-700 text-white' 
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <MapPin size={18} className={isRecordingPath ? 'animate-pulse' : ''} /> 
                        <span className="text-[10px] uppercase font-black">
                          {isRecordingPath ? 'Parar Grabación' : 'Grabar Recorrido'}
                        </span>
                      </button>

                      {isRecordingPath && (
                        <div className="bg-slate-900 text-white p-4 rounded-2xl space-y-3 shadow-2xl border border-slate-700">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-black uppercase text-indigo-400">Coordenadas ({recordedPositions.length})</span>
                            <div className="flex gap-2">
                              <button onClick={copyRecordedPath} className="p-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors" title="Copiar código">
                                <Copy size={12} />
                              </button>
                              <button onClick={clearRecordedPath} className="p-2 bg-red-600 hover:bg-red-500 rounded-lg transition-colors" title="Limpiar todo">
                                <RotateCcw size={12} />
                              </button>
                            </div>
                          </div>
                          <div className="bg-black/40 p-3 rounded-xl max-h-[100px] overflow-y-auto custom-scrollbar font-mono text-[8px] text-indigo-200 leading-tight">
                            {recordedPositions.length > 0 
                              ? recordedPositions.map((p, i) => `{ x: ${p.x.toFixed(1)}, y: ${p.y.toFixed(1)} },`).join('\n')
                              : '// Haz clic en el tablero'}
                          </div>
                        </div>
                      )}

                      {/* 5. Mostrar/Ocultar Casillas */}
                      <button
                        onClick={() => {
                          setShowIndices(!showIndices);
                          if (!showIndices) setIsRecordingPath(false);
                        }}
                        className={`w-full flex items-center justify-center gap-3 p-4 rounded-xl shadow-sm border-2 font-bold transition-all active:scale-95 ${
                          showIndices 
                          ? 'bg-indigo-600 border-indigo-700 text-white' 
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {showIndices ? <EyeOff size={18} /> : <Eye size={18} />}
                        <span className="text-[10px] uppercase font-black">
                          {showIndices ? 'Ocultar Casillas' : 'Mostrar Casillas'}
                        </span>
                      </button>
                    </div>

                    {/* 6 & 7. Probar / Mover a Casilla */}
                    <div className="w-full bg-white p-5 rounded-2xl border-2 border-indigo-100 space-y-4">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Navegación de Prueba</p>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input 
                            type="number" 
                            value={testSquare}
                            onChange={(e) => setTestSquare(parseInt(e.target.value) || 0)}
                            min={0}
                            max={BOARD_SIZE - 1}
                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-black text-slate-700 focus:outline-none focus:border-indigo-300 transition-all"
                            placeholder="N°"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] font-black text-slate-300 uppercase">Casilla</span>
                        </div>
                        <button
                          onClick={jumpToSquare}
                          className="flex-[2] bg-indigo-600 text-white text-[10px] font-black uppercase rounded-xl py-3 hover:bg-indigo-700 transition-all active:scale-95 shadow-md shadow-indigo-100 flex items-center justify-center gap-2"
                        >
                          <MapPin size={14} />
                          Probar / Mover
                        </button>
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Players Status List (Moved to bottom of scrollable area) */}
            <section className="w-full border-t border-slate-100 pt-6">
              <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Participantes</h2>
              <div className="grid grid-cols-1 gap-2">
                {players.map((p, idx) => (
                  <div 
                    key={p.id} 
                    className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-all ${
                      currentTurn === idx ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-100' : 'bg-white border-slate-100'
                    }`}
                  >
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: p.color }} />
                    <span className={`text-sm font-black ${currentTurn === idx ? 'text-indigo-900' : 'text-slate-600'}`}>
                      {p.name}
                    </span>
                    <span className="ml-auto text-[10px] font-bold text-slate-300">Pos. {p.position}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </aside>
      </div>

      {/* Overlays */}
      <CardModal card={selectedCard} isOpen={status === 'card_open'} onClose={closeCard} />
      <SpecialSquareModal square={activeSpecialSquare} isOpen={status === 'special_square_open'} onClose={closeSpecialSquare} />
      <CardEditor cards={cards} setCards={setCards} isOpen={isEditorOpen} onClose={() => setIsEditorOpen(false)} />

      <AnimatePresence>
        {status === 'instructions_open' && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-indigo-900/40 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} 
              animate={{ scale: 1, y: 0 }} 
              className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-2xl text-left max-w-xl border border-indigo-100"
            >
              <div className="w-16 h-16 bg-indigo-100 rounded-3xl flex items-center justify-center mb-6">
                <Brain className="text-indigo-600" size={32} />
              </div>
              <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">TABLERO DE JUEGO</h2>
              <p className="text-indigo-600 font-bold mb-8 uppercase tracking-wider text-[10px] whitespace-pre-line">
                ¿CUÁL ES NUESTRO DESTINO?{"\n"}
                <span className="normal-case opacity-80">Herramientas para emprender un viaje hacia el bienestar comunitario</span>
              </p>
              
              <div className="space-y-4 mb-10">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Instrucciones:</h3>
                <ol className="space-y-3">
                  {[
                    "Cada jugador lanza el dado en su turno.",
                    "Avanza según el número obtenido.",
                    "Si caes en una casilla especial, sigue la instrucción.",
                    "Si caes en \"Toma una tarjeta\", responde la pregunta.",
                    "Gana quien llegue primero a la meta."
                  ].map((text, i) => (
                    <li key={i} className="flex gap-4 text-slate-600 font-medium leading-relaxed">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center text-xs font-black">
                        {i + 1}
                      </span>
                      {text}
                    </li>
                  ))}
                </ol>
              </div>

              <button 
                onClick={() => setStatus('playing')}
                className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                Comenzar juego
                <ArrowRight size={20} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {status === 'finished' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-indigo-900/90 backdrop-blur-md">
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="bg-white p-12 rounded-[3.5rem] shadow-2xl text-center max-w-sm">
              <Trophy size={80} className="text-amber-500 mx-auto mb-6" />
              <h2 className="text-4xl font-black text-slate-900 mb-2">¡Victoria!</h2>
              <p className="text-slate-500 mb-8 font-bold">{players.find(p => p.isWinner)?.name} ha ganado.</p>
              <button 
                onClick={resetGame}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-lg shadow-xl"
              >
                Jugar de nuevo
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

