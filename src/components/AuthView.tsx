/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react';
import { UserProfile, INITIAL_WEIGHTS } from '../types';

interface AuthViewProps {
  onLoginSuccess: (user: UserProfile) => void;
}

export default function AuthView({ onLoginSuccess }: AuthViewProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('isshogaishamu@gmail.com');
  const [password, setPassword] = useState('password123');
  const [confirmPassword, setConfirmPassword] = useState('password123');
  const [fullName, setFullName] = useState('John Doe');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    // Create authentic profile loaded from metadata or default state
    const user: UserProfile = {
      name: email === 'isshogaishamu@gmail.com' ? 'John Doe' : email.split('@')[0],
      email: email,
      savedIds: ['sunrise-apartments', 'green-valley-rooms'],
      comparedIds: ['sunrise-apartments', 'campus-view-lodge', 'green-valley-rooms'],
      reviewsSubmittedCount: 3,
      preferences: { ...INITIAL_WEIGHTS }
    };
    onLoginSuccess(user);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password || !confirmPassword) {
      setError('Please fill in all registration fields.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    const user: UserProfile = {
      name: fullName,
      email: email,
      savedIds: [],
      comparedIds: [],
      reviewsSubmittedCount: 0,
      preferences: { ...INITIAL_WEIGHTS }
    };
    onLoginSuccess(user);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="absolute top-4 left-4 flex items-center space-x-2">
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
          H
        </div>
        <span className="font-bold text-lg text-gray-900 tracking-tight">HIT Navigator</span>
      </div>

      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col items-center">
          {/* Stylized rounded avatar placeholder from Image 3 */}
          <div className="w-16 h-16 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center mb-4 transition-transform hover:scale-105">
            <User className="w-8 h-8 text-blue-500" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight text-center">
            {isSignUp ? 'Sign Up' : 'Login'}
          </h2>
          <p className="mt-1 text-sm text-gray-500 text-center">
            {isSignUp ? 'Create your student account' : 'Access accommodation match dashboard'}
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-600 rounded-lg text-xs font-medium text-center border border-red-100">
            {error}
          </div>
        )}

        {!isSignUp ? (
          // Login Form (Image 3 Left Layout)
          <form className="mt-6 space-y-4" onSubmit={handleLogin} id="login-form">
            <div>
              <label className="sr-only" htmlFor="email-input">Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <User className="h-5 h-5" />
                </span>
                <input
                  id="email-input"
                  name="email"
                  type="email"
                  required
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50/50"
                />
              </div>
            </div>

            <div>
              <label className="sr-only" htmlFor="password-input">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Lock className="h-5 h-5" />
                </span>
                <input
                  id="password-input"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                className="text-xs text-blue-600 hover:text-blue-500 font-medium cursor-pointer"
                onClick={() => alert("Password reset code sent to your student email address.")}
              >
                Forgot password?
              </button>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                id="btn-login-submit"
                className="w-full py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors shadow-sm cursor-pointer"
              >
                Login
              </button>
            </div>

            <div className="text-center pt-2">
              <span className="text-xs text-gray-500">Don't have an account? </span>
              <button
                type="button"
                className="text-xs text-blue-600 hover:text-blue-500 font-semibold cursor-pointer"
                onClick={() => {
                  setError('');
                  setIsSignUp(true);
                }}
              >
                Sign up
              </button>
            </div>
          </form>
        ) : (
          // Sign Up Form (Image 3 Right Layout)
          <form className="mt-6 space-y-4" onSubmit={handleRegister} id="signup-form">
            <div>
              <label className="sr-only" htmlFor="fullname-input">Full Name</label>
              <input
                id="fullname-input"
                name="fullname"
                type="text"
                required
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="block w-full px-3 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50/50"
              />
            </div>

            <div>
              <label className="sr-only" htmlFor="signup-email-input">Email</label>
              <input
                id="signup-email-input"
                name="signup-email"
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full px-3 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50/50"
              />
            </div>

            <div>
              <label className="sr-only" htmlFor="signup-password-input">Password</label>
              <input
                id="signup-password-input"
                name="signup-password"
                type="password"
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full px-3 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50/50"
              />
            </div>

            <div>
              <label className="sr-only" htmlFor="confirm-password-input">Confirm Password</label>
              <input
                id="confirm-password-input"
                name="confirm-password"
                type="password"
                required
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="block w-full px-3 py-3 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50/50"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                id="btn-register-submit"
                className="w-full py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors shadow-sm cursor-pointer"
              >
                Register
              </button>
            </div>

            <div className="text-center pt-2">
              <span className="text-xs text-gray-500">Already have an account? </span>
              <button
                type="button"
                className="text-xs text-blue-600 hover:text-blue-500 font-semibold cursor-pointer"
                onClick={() => {
                  setError('');
                  setIsSignUp(false);
                }}
              >
                Login
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
