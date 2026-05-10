import { useState, useEffect, useCallback } from 'react';

const wordsList = ['react', 'node', 'express', 'mongo', 'socket', 'tailwind', 'javascript', 'html', 'css', 'frontend', 'backend'];

export const useBotEngine = (difficulty, onBotSpawnTroop) => {
  const [botHealth, setBotHealth] = useState(100);

  // Difficulty settings
  const spawnRate = difficulty === 'Easy' ? 5000 : difficulty === 'Medium' ? 3000 : 1500;
  const defendRate = difficulty === 'Easy' ? 4000 : difficulty === 'Medium' ? 2500 : 1000;

  // Bot spawns troops
  useEffect(() => {
    const spawnInterval = setInterval(() => {
      const randomWord = wordsList[Math.floor(Math.random() * wordsList.length)];
      if (onBotSpawnTroop) {
        onBotSpawnTroop(randomWord);
      }
    }, spawnRate);

    return () => clearInterval(spawnInterval);
  }, [spawnRate, onBotSpawnTroop]);

  // Expose a method to handle incoming troops (bot defends)
  const botDefend = useCallback((word, troopId, onDefendSuccess) => {
    // Bot takes some time to "type" and defend
    setTimeout(() => {
      // Simulate typing success 80% of the time
      if (Math.random() > 0.2) {
        onDefendSuccess(troopId);
      } else {
        // Failed to defend, bot takes damage
        setBotHealth(h => Math.max(0, h - 10));
      }
    }, defendRate);
  }, [defendRate]);

  return { botHealth, setBotHealth, botDefend };
};
