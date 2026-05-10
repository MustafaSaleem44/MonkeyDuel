import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 drop-shadow-lg">
        Master the Keyboard. <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
          Destroy your Enemies.
        </span>
      </h1>
      <p className="text-xl text-gray-300 mb-10 max-w-2xl">
        A real-time, fast-paced typing battle game. Deploy troops by typing words, and defend your base by perfectly matching incoming enemy words.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <Link to="/register" className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1">
          Play Now for Free
        </Link>
        <Link to="/login" className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all border border-slate-700">
          Login to Account
        </Link>
      </div>
    </div>
  );
};

export default Home;
