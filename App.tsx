
import React, { useState, useEffect, useCallback } from 'react';
import { GameState, WaveTopic, QuizQuestion, GameScore } from './types';
import { generateQuestion } from './services/geminiService';
import GameScene from './components/GameScene';
import QuizOverlay from './components/QuizOverlay';
import Crosshair from './components/Crosshair';
import { Target, Trophy, Info, Play, RefreshCcw, MousePointer2, Move, Crosshair as AimIcon } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [score, setScore] = useState<GameScore>({ total: 0, correct: 0, totalAnswered: 0 });
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(null);
  const [isQuizLoading, setIsQuizLoading] = useState(false);

  const handleHitTarget = async (topic: WaveTopic) => {
    setGameState(GameState.QUIZ);
    setIsQuizLoading(true);
    try {
      const question = await generateQuestion(topic);
      setCurrentQuestion(question);
    } catch (err) {
      console.error("Failed to load question", err);
      setGameState(GameState.PLAYING);
    } finally {
      setIsQuizLoading(false);
    }
  };

  const handleQuizClose = (isCorrect: boolean) => {
    setScore(prev => ({
      total: prev.total + (isCorrect ? (currentQuestion?.points || 0) : 0),
      correct: prev.correct + (isCorrect ? 1 : 0),
      totalAnswered: prev.totalAnswered + 1
    }));
    setGameState(GameState.PLAYING);
    setCurrentQuestion(null);
  };

  return (
    <div className="relative w-full h-full text-white bg-black font-sans select-none overflow-hidden">
      {/* Game HUD */}
      {gameState !== GameState.MENU && gameState !== GameState.GAMEOVER && (
        <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start pointer-events-none z-20">
          <div className="flex gap-6">
            <div className="bg-black/70 backdrop-blur-md border border-cyan-500/30 p-4 rounded-xl flex items-center gap-3 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
              <Trophy className="text-yellow-400" size={24} />
              <div>
                <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest font-orbitron">Total Score</p>
                <p className="text-2xl font-bold font-orbitron leading-none">{score.total}</p>
              </div>
            </div>
            <div className="bg-black/70 backdrop-blur-md border border-cyan-500/30 p-4 rounded-xl flex items-center gap-3 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
              <Target className="text-cyan-400" size={24} />
              <div>
                <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest font-orbitron">Accuracy</p>
                <p className="text-2xl font-bold font-orbitron leading-none">
                  {score.totalAnswered === 0 ? '0%' : Math.round((score.correct / score.totalAnswered) * 100) + '%'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-black/70 backdrop-blur-md border border-cyan-500/30 p-4 rounded-xl hidden md:flex items-center gap-2">
             <Info className="text-cyan-400" size={16} />
             <span className="text-xs font-bold text-slate-300 uppercase tracking-tighter">Eliminate anomalies to initiate quiz sequence</span>
          </div>
        </div>
      )}

      {/* Crosshair */}
      {gameState === GameState.PLAYING && <Crosshair />}

      {/* 3D Scene */}
      {(gameState === GameState.PLAYING || gameState === GameState.QUIZ) && (
        <div className="absolute inset-0 z-0">
          <GameScene onHitTarget={handleHitTarget} />
        </div>
      )}

      {/* Main Menu Overlay */}
      {gameState === GameState.MENU && (
        <div className="absolute inset-0 bg-slate-950 z-50 flex flex-col items-center justify-center p-6 overflow-y-auto">
          <div className="max-w-4xl w-full text-center space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {/* Logo Section */}
            <div className="space-y-4">
              <h1 className="text-7xl md:text-9xl font-black font-orbitron tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 drop-shadow-2xl">
                WAVEQUEST
              </h1>
              <div className="flex items-center justify-center gap-4">
                <div className="h-px w-20 bg-cyan-800"></div>
                <p className="text-cyan-500 font-orbitron tracking-[0.5em] uppercase text-sm md:text-base font-bold">
                  Physics Training Module
                </p>
                <div className="h-px w-20 bg-cyan-800"></div>
              </div>
            </div>

            {/* Controls Section (Prominent) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900/80 p-6 rounded-2xl border-2 border-cyan-500/20 flex flex-col items-center gap-3">
                <div className="w-12 h-12 bg-cyan-500/10 rounded-full flex items-center justify-center text-cyan-400">
                  <Move size={28} />
                </div>
                <h4 className="font-orbitron font-bold text-white uppercase text-sm">Motion</h4>
                <p className="text-2xl font-black text-cyan-400 font-orbitron">WASD</p>
              </div>
              <div className="bg-slate-900/80 p-6 rounded-2xl border-2 border-cyan-500/20 flex flex-col items-center gap-3">
                <div className="w-12 h-12 bg-cyan-500/10 rounded-full flex items-center justify-center text-cyan-400">
                  <AimIcon size={28} />
                </div>
                <h4 className="font-orbitron font-bold text-white uppercase text-sm">Aim</h4>
                <p className="text-2xl font-black text-cyan-400 font-orbitron">MOUSE</p>
              </div>
              <div className="bg-slate-900/80 p-6 rounded-2xl border-2 border-cyan-500/20 flex flex-col items-center gap-3">
                <div className="w-12 h-12 bg-cyan-500/10 rounded-full flex items-center justify-center text-cyan-400">
                  <MousePointer2 size={28} />
                </div>
                <h4 className="font-orbitron font-bold text-white uppercase text-sm">Fire</h4>
                <p className="text-2xl font-black text-cyan-400 font-orbitron">LEFT CLICK</p>
              </div>
            </div>

            {/* Mission Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
              <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-700/50 backdrop-blur-xl">
                <h3 className="text-white font-orbitron font-bold mb-3 flex items-center gap-2">
                  <Play size={16} className="text-cyan-400" /> MISSION BRIEFING
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  The simulation is compromised by wave interference anomalies. Navigate the 3D grid and neutralize them. Accurate hits will trigger diagnostic physics challenges from the AI core.
                </p>
              </div>
              <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-700/50 backdrop-blur-xl">
                <h3 className="text-white font-orbitron font-bold mb-3 flex items-center gap-2">
                   <Target size={16} className="text-cyan-400" /> CURRICULUM CORE
                </h3>
                <ul className="text-slate-400 text-xs font-orbitron space-y-2 uppercase tracking-widest">
                  <li className="flex justify-between border-b border-slate-800 pb-1">
                    <span>Strings & Harmonics</span>
                    <span className="text-cyan-500">ACTIVE</span>
                  </li>
                  <li className="flex justify-between border-b border-slate-800 pb-1">
                    <span>Sound Resonance</span>
                    <span className="text-cyan-500">ACTIVE</span>
                  </li>
                  <li className="flex justify-between border-b border-slate-800 pb-1">
                    <span>Microwave Standing Waves</span>
                    <span className="text-cyan-500">ACTIVE</span>
                  </li>
                  <li className="flex justify-between">
                    <span>Superposition Principle</span>
                    <span className="text-cyan-500">ACTIVE</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Start Button */}
            <div className="flex flex-col items-center gap-4 pt-4">
              <button
                onClick={() => setGameState(GameState.PLAYING)}
                className="group relative inline-flex items-center justify-center gap-6 bg-cyan-500 hover:bg-cyan-400 text-black px-24 py-8 rounded-2xl font-orbitron text-4xl font-black transition-all hover:scale-105 active:scale-95 shadow-[0_0_80px_rgba(6,182,212,0.4)]"
              >
                INITIALIZE
              </button>
              <p className="text-slate-500 text-xs font-orbitron uppercase tracking-widest animate-pulse">
                Escape key to release system cursor
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quiz UI Overlay */}
      {gameState === GameState.QUIZ && (
        <div className="absolute inset-0 z-40 bg-black/40 backdrop-blur-sm">
          <QuizOverlay 
            question={currentQuestion} 
            loading={isQuizLoading} 
            onClose={handleQuizClose} 
          />
        </div>
      )}

      {/* Game Over Screen */}
      {gameState === GameState.GAMEOVER && (
        <div className="absolute inset-0 bg-slate-950 z-50 flex items-center justify-center">
           <div className="text-center p-16 border-2 border-cyan-500/30 rounded-[40px] bg-slate-900/80 backdrop-blur-2xl shadow-2xl">
             <h2 className="text-7xl font-orbitron font-black mb-4 text-white">MISSION END</h2>
             <div className="h-1 bg-cyan-500/20 mb-8"></div>
             <p className="text-3xl text-cyan-400 mb-12 font-orbitron font-bold uppercase tracking-widest">Score: {score.total}</p>
             <button 
               onClick={() => window.location.reload()}
               className="flex items-center gap-4 bg-white text-black px-12 py-5 rounded-2xl font-orbitron font-black text-xl hover:bg-cyan-400 transition-all hover:scale-105"
             >
               <RefreshCcw size={28} />
               RE-INITIALIZE
             </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;
