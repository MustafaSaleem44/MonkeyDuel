import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import { AuthContext } from '../context/AuthContext';
import { useBotEngine } from '../hooks/useBotEngine';

const SOCKET_URL = 'http://localhost:5000';
const WORDS_LIST = ['react', 'node', 'express', 'mongo', 'socket', 'tailwind', 'javascript', 'html', 'css', 'frontend', 'backend'];

const Game = () => {
  const { mode } = useParams(); // 'bot' or 'multiplayer'
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [socket, setSocket] = useState(null);
  const [roomId, setRoomId] = useState(null);
  const [gameState, setGameState] = useState('waiting'); // waiting, playing, won, lost
  const [opponent, setOpponent] = useState(mode === 'bot' ? { username: 'Bot (Medium)' } : null);
  
  const [playerHealth, setPlayerHealth] = useState(100);
  const [enemyHealth, setEnemyHealth] = useState(100);
  
  const [playerTroops, setPlayerTroops] = useState([]);
  const [enemyTroops, setEnemyTroops] = useState([]);
  
  const [currentInput, setCurrentInput] = useState('');
  const inputRef = useRef(null);

  // --- MULTIPLAYER SETUP ---
  useEffect(() => {
    if (mode !== 'multiplayer' || !user) return;
    
    const newSocket = io(SOCKET_URL, { withCredentials: true });
    setSocket(newSocket);

    newSocket.emit('joinMatchmaking', user);

    newSocket.on('matchFound', (data) => {
      setRoomId(data.roomId);
      setOpponent(data.opponent);
      setGameState('playing');
    });

    newSocket.on('enemyTroopSpawned', (data) => {
      spawnEnemyTroop(data.word);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [mode, user]);

  // --- BOT SETUP ---
  const handleBotSpawn = (word) => {
    if (gameState === 'playing') {
      spawnEnemyTroop(word);
    }
  };
  
  const { botHealth, setBotHealth, botDefend } = useBotEngine(mode === 'bot' ? 'Medium' : null, handleBotSpawn);

  useEffect(() => {
    if (mode === 'bot') {
      setGameState('playing');
    }
  }, [mode]);

  useEffect(() => {
    if (mode === 'bot') {
      setEnemyHealth(botHealth);
      if (botHealth <= 0) setGameState('won');
    }
  }, [botHealth, mode]);

  // --- GAME LOOP & TROOP MOVEMENT ---
  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      setPlayerTroops(troops => troops.map(t => ({ ...t, y: t.y - 5 })).filter(t => {
        if (t.y < 10) {
          // Hit enemy base
          if (mode === 'bot') {
            setBotHealth(h => Math.max(0, h - 10));
          } else {
             // Multiplayer hit logic can be simplified for this assignment
             setEnemyHealth(h => Math.max(0, h - 10)); 
          }
          return false;
        }
        return true;
      }));

      setEnemyTroops(troops => troops.map(t => ({ ...t, y: t.y + 5 })).filter(t => {
        if (t.y > 90) {
          // Hit player base
          setPlayerHealth(h => {
            const newHealth = Math.max(0, h - 10);
            if (newHealth <= 0) setGameState('lost');
            return newHealth;
          });
          return false;
        }
        return true;
      }));
    }, 100);

    return () => clearInterval(interval);
  }, [gameState, mode, setBotHealth]);

  // --- ACTIONS ---
  const spawnEnemyTroop = (word) => {
    setEnemyTroops(prev => [...prev, { id: Date.now() + Math.random(), word, y: 10 }]);
  };

  const handleSpawnPlayerTroop = (word) => {
    setPlayerTroops(prev => [...prev, { id: Date.now() + Math.random(), word, y: 90 }]);
    if (mode === 'multiplayer' && socket && roomId) {
      socket.emit('spawnTroop', { roomId, word });
    } else if (mode === 'bot') {
      botDefend(word, Date.now(), () => {
        // Bot successfully defended (we could remove our troop, but for simplicity we let it ride and bot just takes no damage, or we remove it)
        // A complex game would sync this perfectly.
      });
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value.toLowerCase();
    setCurrentInput(val);

    // Check if we typed a word to defend against an enemy
    const enemyMatch = enemyTroops.find(t => t.word === val);
    if (enemyMatch) {
      setEnemyTroops(prev => prev.filter(t => t.id !== enemyMatch.id));
      setCurrentInput('');
      return;
    }

    // Check if we typed a word to spawn a troop
    if (WORDS_LIST.includes(val)) {
      handleSpawnPlayerTroop(val);
      setCurrentInput('');
      return;
    }
  };

  if (gameState === 'waiting') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500 mb-4"></div>
        <h2 className="text-2xl font-bold text-white">Searching for an opponent...</h2>
      </div>
    );
  }

  if (gameState === 'won' || gameState === 'lost') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <h1 className={`text-6xl font-black mb-6 ${gameState === 'won' ? 'text-green-500' : 'text-red-500'}`}>
          {gameState === 'won' ? 'VICTORY!' : 'DEFEAT'}
        </h1>
        <button onClick={() => navigate('/dashboard')} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-bold transition-colors">
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[85vh] max-w-5xl mx-auto w-full p-4">
      {/* OPPONENT BASE */}
      <div className="bg-red-950 border-2 border-red-800 rounded-t-xl p-4 flex justify-between items-center z-10 shadow-lg">
        <div>
          <h3 className="font-bold text-red-200">{opponent?.username}</h3>
          <p className="text-xs text-red-400">Enemy</p>
        </div>
        <div className="w-1/2 bg-slate-900 h-6 rounded-full overflow-hidden border border-slate-700">
          <div className="bg-red-500 h-full transition-all duration-300" style={{ width: `${enemyHealth}%` }}></div>
        </div>
        <div className="font-bold text-red-500">{enemyHealth} HP</div>
      </div>

      {/* BATTLEFIELD */}
      <div className="flex-grow bg-slate-900 border-x-2 border-slate-800 relative overflow-hidden battlefield-bg">
        {/* Midline */}
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-800/50 border-t border-dashed border-slate-600"></div>

        {/* Player Troops (Moving Up) */}
        {playerTroops.map(t => (
          <div key={t.id} className="absolute left-1/2 -translate-x-1/2 transition-all duration-100 ease-linear flex flex-col items-center" style={{ top: `${t.y}%`, marginLeft: `${(t.id % 40) - 20}px` }}>
            <span className="text-xs font-bold text-blue-300 bg-slate-800/80 px-2 py-0.5 rounded mb-1">{t.word}</span>
            <div className="w-8 h-8 bg-blue-500 rounded-full border-2 border-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.8)]"></div>
          </div>
        ))}

        {/* Enemy Troops (Moving Down) */}
        {enemyTroops.map(t => (
          <div key={t.id} className="absolute left-1/2 -translate-x-1/2 transition-all duration-100 ease-linear flex flex-col items-center" style={{ top: `${t.y}%`, marginLeft: `${(t.id % 40) - 20}px` }}>
            <div className="w-8 h-8 bg-red-500 rounded-full border-2 border-red-300 shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
            <span className="text-xs font-bold text-red-300 bg-slate-800/80 px-2 py-0.5 rounded mt-1">{t.word}</span>
          </div>
        ))}
      </div>

      {/* PLAYER BASE */}
      <div className="bg-blue-950 border-2 border-blue-800 rounded-b-xl p-4 flex flex-col z-10 shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="font-bold text-blue-200">{user?.username || 'Player'}</h3>
            <p className="text-xs text-blue-400">You</p>
          </div>
          <div className="w-1/2 bg-slate-900 h-6 rounded-full overflow-hidden border border-slate-700">
            <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${playerHealth}%` }}></div>
          </div>
          <div className="font-bold text-blue-500">{playerHealth} HP</div>
        </div>

        {/* Typing Input */}
        <div className="flex space-x-4">
          <input
            ref={inputRef}
            type="text"
            value={currentInput}
            onChange={handleInputChange}
            autoFocus
            className="flex-grow px-4 py-3 bg-slate-800 border-2 border-blue-500 rounded-lg text-white font-mono text-xl focus:outline-none focus:shadow-[0_0_15px_rgba(59,130,246,0.5)] transition-shadow"
            placeholder="Type words here to attack or defend..."
          />
        </div>
        
        {/* Available Words Hint */}
        <div className="mt-4">
          <p className="text-xs text-slate-400 mb-1">Available Words to Spawn Troops:</p>
          <div className="flex flex-wrap gap-2">
            {WORDS_LIST.map(w => (
              <span key={w} className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700">{w}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Game;
