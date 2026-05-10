import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <span className="text-white font-bold text-lg tracking-wider">TYPING DUEL</span>
            <p className="text-gray-400 text-sm mt-1">Real-time typing battle game.</p>
          </div>
          <div className="flex space-x-6 text-gray-400 text-sm">
            <a href="#" className="hover:text-white transition-colors">Contact Us</a>
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
          </div>
        </div>
        <div className="mt-6 text-center text-gray-500 text-xs">
          &copy; {new Date().getFullYear()} Typing Duel. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
