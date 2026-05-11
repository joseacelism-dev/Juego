import { Card, Player, SpecialSquare } from './types';

export interface Point { x: number; y: number; }

/**
 * RECORRIDO DEL TABLERO (0 a 31)
 * Estas coordenadas (en %) definen el camino que siguen las fichas.
 * Pega aquí las coordenadas capturadas con el modo de calibración.
 */
export const boardPositions: Point[] = [
  { x: 28.5, y: 3.7 }, // 0: Inicio
  { x: 25.7, y: 16.5 }, // 1
  { x: 10.8, y: 24.3 }, // 2
  { x: 18.6, y: 35.9 }, // 3
  { x: 25.7, y: 30.9 }, // 4
  { x: 30.7, y: 27.8 }, // 5
  { x: 39.3, y: 17.3 }, // 6
  { x: 49.4, y: 10.5 }, // 7
  { x: 52.1, y: 19.5 }, // 8
  { x: 67.3, y: 22.8 }, // 9
  { x: 75.1, y: 23.3 }, // 10
  { x: 82.1, y: 25.3 }, // 11
  { x: 85.1, y: 40.7 }, // 12
  { x: 75.3, y: 40.7 }, // 13
  { x: 63.7, y: 37.7 }, // 14
  { x: 57.9, y: 34.6 }, // 15
  { x: 44.8, y: 37.7 }, // 16
  { x: 37.0, y: 52.0 }, // 17
  { x: 24.7, y: 45.7 }, // 18
  { x: 9.6, y: 56.8 }, // 19
  { x: 9.1, y: 68.4 }, // 20
  { x: 9.3, y: 84.0 }, // 21
  { x: 20.2, y: 91.8 }, // 22
  { x: 37.5, y: 89.0 }, // 23
  { x: 49.9, y: 87.3 }, // 24
  { x: 52.4, y: 79.5 }, // 25
  { x: 53.1, y: 67.1 }, // 26
  { x: 54.9, y: 60.3 }, // 27
  { x: 59.9, y: 52.8 }, // 28
  { x: 67.8, y: 72.9 }, // 29
  { x: 76.3, y: 89.3 }, // 30
  { x: 89.9, y: 64.6 }, // 31: Meta
];

export const BOARD_SIZE = boardPositions.length; 

export const specialSquares: Record<number, SpecialSquare> = {
  1: {
    type: "card",
    title: "Toma una tarjeta",
    message: "Toma una tarjeta aleatoria."
  },
  2: {
    type: "question",
    title: "Pregunta",
    message: "NO HAY SALUD MENTAL SIN..."
  },
  3: {
    type: "advance",
    title: "Dormir bien",
    message: "Dormir bien todas las noches te hace avanzar 2 casillas.",
    move: 2
  },
  4: {
    type: "reroll",
    title: "Vuelve a lanzar",
    message: "¡Qué suerte! Vuelve a lanzar el dado."
  },
  5: {
    type: "card",
    title: "Toma una tarjeta",
    message: "Toma una tarjeta aleatoria."
  },
  7: {
    type: "advance",
    title: "Avanza",
    message: "Avanza 2 casillas.",
    move: 2
  },
  8: {
    type: "card",
    title: "Toma una tarjeta",
    message: "Toma una tarjeta aleatoria."
  },
  9: {
    type: "question",
    title: "Pregunta",
    message: "¿Cómo puede ayudar a una persona con problemas de salud mental?"
  },
  11: {
    type: "advance",
    title: "Actividad física",
    message: "La actividad física es vital. Avanza 3 casillas.",
    move: 3
  },
  13: {
    type: "reroll",
    title: "Vuelve a lanzar",
    message: "¡Genial! Vuelve a lanzar el dado."
  },
  15: {
    type: "skip_turn",
    title: "Autoestigma",
    message: "El autoestigma te detiene. Pierdes el próximo turno."
  },
  16: {
    type: "card",
    title: "Toma una tarjeta",
    message: "Toma una tarjeta aleatoria."
  },
  17: {
    type: "advance",
    title: "Avanza",
    message: "Avanza 3 casillas.",
    move: 3
  },
  18: {
    type: "reroll",
    title: "Vuelve a lanzar",
    message: "¡Increíble! Vuelve a lanzar el dado."
  },
  19: {
    type: "card",
    title: "Toma una tarjeta",
    message: "Toma una tarjeta aleatoria."
  },
  21: {
    type: "back",
    title: "Pensamientos obsesivos",
    message: "Los pensamientos obsesivos te frenan. Retrocede 2 casillas.",
    move: -2
  },
  22: {
    type: "back",
    title: "Retrocede",
    message: "Retrocede 2 casillas.",
    move: -2
  },
  24: {
    type: "card",
    title: "Toma una tarjeta",
    message: "Toma una tarjeta aleatoria."
  },
  26: {
    type: "card",
    title: "Toma una tarjeta",
    message: "Toma una tarjeta aleatoria."
  },
  28: {
    type: "skip_turn",
    title: "Ola de estrés",
    message: "Una ola de estrés te ha golpeado. Pierdes el próximo turno."
  },
  29: {
    type: "advance",
    title: "Comer bien",
    message: "Una buena alimentación te da energía. Avanza 2 casillas.",
    move: 2
  },
  30: {
    type: "card",
    title: "Toma una tarjeta",
    message: "Toma una tarjeta aleatoria."
  },
  31: {
    type: "finish",
    title: "Meta",
    message: "¡Felicitaciones! Has llegado a la meta."
  }
};


export const INITIAL_CARDS: Card[] = [
  { id: '1', text: '¿Cómo puedo evaluar mi bienestar emocional actual y cuáles son las señales de alerta que debo reconocer?', category: 'question' },
  { id: '2', text: '¿Cuáles son mis prácticas de autocuidado y cómo puedo mejorarlas?', category: 'question' },
  { id: '3', text: '¿Cómo mis relaciones personales afectan mi salud mental y cómo puedo mejorarlas?', category: 'question' },
  { id: '4', text: '¿Cómo puedo tener un equilibrio saludable entre trabajo, descanso y ocio en mi vida?', category: 'question' },
  { id: '5', text: '¿Cómo manejar el estrés y la ansiedad en situaciones difíciles?', category: 'question' },
  { id: '6', text: '¿A quién puedo acudir para buscar ayuda profesional si siento que no puedo manejar mi salud mental?', category: 'question' },
  { id: '7', text: '¿Cómo puedo contribuir al bienestar mental de las personas a mi alrededor?', category: 'question' },
  { id: '8', text: '¿Qué recursos comunitarios están disponibles para ayudar a quienes enfrentan desafíos de salud mental?', category: 'question' },
  { id: '9', text: '¿Cuáles son los principales trastornos mentales y cómo estos pueden afectar a las personas?', category: 'question' },
  { id: '10', text: '¿Cómo puedo promover un entorno inclusivo y libre de estigmas respecto a la salud mental?', category: 'question' },
];

export const INITIAL_PLAYERS: Player[] = [
  { id: 1, name: 'Jugador 1', color: '#FF5F6D', position: 0, isWinner: false },
  { id: 2, name: 'Jugador 2', color: '#FFC371', position: 0, isWinner: false },
  { id: 3, name: 'Jugador 3', color: '#2193b0', position: 0, isWinner: false },
  { id: 4, name: 'Jugador 4', color: '#6dd5ed', position: 0, isWinner: false },
  { id: 5, name: 'Jugador 5', color: '#a855f7', position: 0, isWinner: false },
];

export const PLAYER_COLORS = [
  '#FF5F6D', // Redish
  '#FFC371', // Orange
  '#4facfe', // Blue
  '#00f2fe', // Cyan
];
