import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="max-w-4xl mx-auto mt-12 px-4">
      <h2 className="text-3xl font-bold text-white mb-2">Welcome back, {user?.username}!</h2>
      <p className="text-gray-400 mb-8">Select a game mode to begin your duel.</p>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Multiplayer Card */}
        <div className="bg-slate-800 rounded-xl p-8 border border-slate-700 hover:border-blue-500 transition-colors group cursor-pointer relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <h3 className="text-2xl font-bold text-white mb-3">1v1 Multiplayer</h3>
          <p className="text-gray-400 mb-6">Battle against a real opponent online. Matchmaking will find a worthy adversary.</p>
          <Link to="/game/multiplayer" className="inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors w-full text-center relative z-10">
            Find Match
          </Link>
        </div>

        {/* Single Player Card */}
        <div className="bg-slate-800 rounded-xl p-8 border border-slate-700 hover:border-purple-500 transition-colors group cursor-pointer relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <h3 className="text-2xl font-bold text-white mb-3">Practice vs Bot</h3>
          <p className="text-gray-400 mb-6">Hone your skills against an AI opponent with adjustable difficulty levels.</p>
          <div className="flex flex-col sm:flex-row gap-3 relative z-10">
            <Link to="/game/bot?diff=Easy" className="flex-1 px-4 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors text-center">
              Easy
            </Link>
            <Link to="/game/bot?diff=Medium" className="flex-1 px-4 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-colors text-center">
              Medium
            </Link>
            <Link to="/game/bot?diff=Hard" className="flex-1 px-4 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors text-center">
              Hard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
