import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import io from 'socket.io-client';
import { AuthContext } from '../context/AuthContext';
import { useBotEngine } from '../hooks/useBotEngine';
import { getRandomParagraphWords } from '../utils/paragraphs';

const SOCKET_URL = import.meta.env.MODE === 'production' ? window.location.origin : 'http://localhost:5000';

// Dynamic speed calculation based on word length. 
// A short word (3 letters) has speed ~6.5. A long word (10 letters) has speed ~3.
const getTroopSpeed = (word) => Math.max(0.5, 8 - (word.length * 0.5));

const Game = () => {
  const { mode } = useParams(); // 'bot' or 'multiplayer'
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const difficulty = queryParams.get('diff') || 'Medium';

  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [socket, setSocket] = useState(null);
  const [roomId, setRoomId] = useState(null);
  const [gameState, setGameState] = useState('waiting'); // waiting, playing, won, lost
  const [opponent, setOpponent] = useState(mode === 'bot' ? { username: `Bot (${difficulty})` } : null);
  
  const [playerHealth, setPlayerHealth] = useState(100);
  const [enemyHealth, setEnemyHealth] = useState(100);
  
  const [playerTroops, setPlayerTroops] = useState([]);
  const [enemyTroops, setEnemyTroops] = useState([]);
  
  const [currentInput, setCurrentInput] = useState('');
  const inputRef = useRef(null);

  // Paragraph Mechanics
  const [myParagraph, setMyParagraph] = useState([]);
  const [myWordIndex, setMyWordIndex] = useState(0);
  const [botParagraph, setBotParagraph] = useState([]);

  useEffect(() => {
    setMyParagraph(getRandomParagraphWords());
    if (mode === 'bot') {
      setBotParagraph(getRandomParagraphWords());
    }
  }, [mode]);

  const spawnEnemyTroop = useCallback((troop) => {
    setEnemyTroops(prev => [...prev, troop]);
  }, []);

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
      spawnEnemyTroop(data.troop);
    });

    newSocket.on('troopDefended', (data) => {
      setPlayerTroops(prev => prev.filter(t => t.id !== data.troopId));
    });

    return () => {
      newSocket.disconnect();
    };
  }, [mode, user, spawnEnemyTroop]);

  // --- BOT SETUP ---
  const handleBotSpawn = useCallback((word) => {
    if (gameState === 'playing') {
      spawnEnemyTroop({ id: Date.now() + Math.random(), word, y: 10 });
    }
  }, [gameState, spawnEnemyTroop]);
  
  const { botHealth, setBotHealth, botDefend } = useBotEngine(mode === 'bot' ? difficulty : null, botParagraph, handleBotSpawn);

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
      setPlayerTroops(troops => troops.map(t => ({ ...t, y: t.y - getTroopSpeed(t.word) })).filter(t => {
        if (t.y < 10) {
          // Hit enemy base. Damage = word length
          const damage = t.word.length;
          if (mode === 'bot') {
            setBotHealth(h => Math.max(0, h - damage));
          } else {
             setEnemyHealth(h => {
               const newHealth = Math.max(0, h - damage);
               if (newHealth <= 0) setGameState('won');
               return newHealth;
             }); 
          }
          return false;
        }
        return true;
      }));

      setEnemyTroops(troops => troops.map(t => ({ ...t, y: t.y + getTroopSpeed(t.word) })).filter(t => {
        if (t.y > 90) {
          // Hit player base. Damage = word length
          const damage = t.word.length;
          setPlayerHealth(h => {
            const newHealth = Math.max(0, h - damage);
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
  const handleSpawnPlayerTroop = (word) => {
    const newTroop = { id: Date.now() + Math.random(), word, y: 90 };
    setPlayerTroops(prev => [...prev, newTroop]);
    
    if (mode === 'multiplayer' && socket && roomId) {
      socket.emit('spawnTroop', { roomId, troop: { ...newTroop, y: 10 } });
    } else if (mode === 'bot') {
      botDefend(word, newTroop.id, (troopId) => {
        setPlayerTroops(prev => prev.filter(t => t.id !== troopId));
      });
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value.trim().toLowerCase();
    setCurrentInput(val);

    // Option A: Check if we typed an enemy word to defend against it out-of-sequence
    const enemyMatch = enemyTroops.find(t => t.word === val);
    if (enemyMatch) {
      setEnemyTroops(prev => prev.filter(t => t.id !== enemyMatch.id));
      setCurrentInput('');
      
      if (mode === 'multiplayer' && socket && roomId) {
        socket.emit('defendTroop', { roomId, troopId: enemyMatch.id });
      }
      return;
    }

    // Check if we typed the current sequential word to spawn our troop
    if (myParagraph.length > 0 && val === myParagraph[myWordIndex]) {
      handleSpawnPlayerTroop(val);
      setCurrentInput('');
      
      const nextIndex = myWordIndex + 1;
      if (nextIndex >= myParagraph.length) {
        // We finished the paragraph, fetch a new one
        setMyParagraph(getRandomParagraphWords());
        setMyWordIndex(0);
      } else {
        setMyWordIndex(nextIndex);
      }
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
    <div className="flex flex-col h-screen max-w-5xl mx-auto w-full p-2 sm:p-4">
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
            <div className={`rounded-full border-2 border-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.8)] bg-blue-500 flex items-center justify-center`} style={{ width: `${Math.max(20, t.word.length * 6)}px`, height: `${Math.max(20, t.word.length * 6)}px` }}></div>
          </div>
        ))}

        {/* Enemy Troops (Moving Down) */}
        {enemyTroops.map(t => (
          <div key={t.id} className="absolute left-1/2 -translate-x-1/2 transition-all duration-100 ease-linear flex flex-col items-center" style={{ top: `${t.y}%`, marginLeft: `${(t.id % 40) - 20}px` }}>
            <div className={`rounded-full border-2 border-red-300 shadow-[0_0_10px_rgba(239,68,68,0.8)] bg-red-500 flex items-center justify-center`} style={{ width: `${Math.max(20, t.word.length * 6)}px`, height: `${Math.max(20, t.word.length * 6)}px` }}></div>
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
        <div className="flex flex-col space-y-2 mt-2">
          {/* Paragraph Display */}
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm leading-relaxed flex flex-wrap gap-x-2 gap-y-1 items-center min-h-[2.5rem]">
            {myParagraph.slice(Math.max(0, myWordIndex - 3), myWordIndex + 12).map((w, index) => {
              const originalIndex = Math.max(0, myWordIndex - 3) + index;
              if (originalIndex < myWordIndex) {
                return <span key={originalIndex} className="text-slate-600 line-through">{w}</span>;
              } else if (originalIndex === myWordIndex) {
                return <span key={originalIndex} className="text-white font-bold bg-blue-600/30 px-1 rounded underline">{w}</span>;
              } else {
                return <span key={originalIndex} className="text-slate-400">{w}</span>;
              }
            })}
            {myWordIndex + 12 < myParagraph.length && <span className="text-slate-600">...</span>}
          </div>

          <input
            ref={inputRef}
            type="text"
            value={currentInput}
            onChange={handleInputChange}
            autoFocus
            className="w-full px-3 py-2 bg-slate-800 border-2 border-blue-500 rounded-lg text-white font-mono text-lg focus:outline-none focus:shadow-[0_0_15px_rgba(59,130,246,0.5)] transition-shadow"
            placeholder={`Type: "${myParagraph[myWordIndex] || ''}" (or type enemy words to defend)`}
          />
        </div>
        
      </div>
    </div>
  );
};

export default Game;
