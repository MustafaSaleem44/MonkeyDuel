import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!email) {
      setError('Please enter your email');
      return;
    }

    try {
      const res = await fetch('/api/auth/forgotpassword', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      // For this assignment, we'll display the token directly. In real life, it's emailed.
      setMessage(`Token generated: ${data.resetToken} (Normally this is emailed)`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <div className="w-full max-w-md p-8 bg-slate-900 rounded-xl border border-slate-700 shadow-2xl">
        <h2 className="text-3xl font-bold text-white mb-6 text-center">Reset Password</h2>
        <p className="text-gray-400 mb-6 text-center text-sm">Enter your email and we'll generate a reset token for you.</p>
        
        {error && <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded mb-4">{error}</div>}
        {message && <div className="bg-green-500/10 border border-green-500 text-green-500 px-4 py-3 rounded mb-4 break-words text-sm">{message}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-400 text-sm font-bold mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:border-blue-500"
              placeholder="Enter your email"
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors">
            Get Reset Token
          </button>
        </form>
        <div className="mt-6 text-center text-sm text-gray-400">
          <Link to="/reset-password/test" className="text-blue-400 hover:text-blue-300 transition-colors">Go to Reset Form</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
