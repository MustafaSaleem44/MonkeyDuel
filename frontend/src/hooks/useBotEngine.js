import { useState, useEffect, useCallback, useRef } from 'react';

export const useBotEngine = (difficulty, botParagraphWords, onBotSpawnTroop) => {
  const [botHealth, setBotHealth] = useState(100);

  // Difficulty settings
  const spawnRate = difficulty === 'Easy' ? 4000 : difficulty === 'Medium' ? 2500 : 1500;
  const defendRate = difficulty === 'Easy' ? 3000 : difficulty === 'Medium' ? 2000 : 1000;

  // Use refs
  const spawnTroopRef = useRef(onBotSpawnTroop);
  const botWordIndexRef = useRef(0);

  useEffect(() => {
    spawnTroopRef.current = onBotSpawnTroop;
  }, [onBotSpawnTroop]);

  // Bot spawns troops
  useEffect(() => {
    if (!difficulty || !botParagraphWords || botParagraphWords.length === 0) return; // Do not run bot engine in multiplayer

    const spawnInterval = setInterval(() => {
      if (spawnTroopRef.current) {
        // Get current sequential word
        const word = botParagraphWords[botWordIndexRef.current];
        spawnTroopRef.current(word);
        
        // Advance index or loop
        botWordIndexRef.current = (botWordIndexRef.current + 1) % botParagraphWords.length;
      }
    }, spawnRate);

    return () => clearInterval(spawnInterval);
  }, [spawnRate, difficulty, botParagraphWords]);

  // Expose a method to handle incoming troops (bot defends)
  const botDefend = useCallback((word, troopId, onDefendSuccess) => {
    // Bot takes some time to "type" and defend
    setTimeout(() => {
      // Simulate typing success 80% of the time
      if (Math.random() > 0.2) {
        onDefendSuccess(troopId);
      } else {
        // Failed to defend, bot takes damage based on word length
        setBotHealth(h => Math.max(0, h - word.length));
      }
    }, defendRate);
  }, [defendRate]);

  return { botHealth, setBotHealth, botDefend };
};
