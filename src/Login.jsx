import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DEMO_USERS } from './data/credentials';
import './login-animations.css';

// Illustration Carousel Component
function IllustrationCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const slides = [
    { title: "Finally, You're Here!", subtitle: "Welcome to your travel dashboard" },
    { title: "Plan Your Journey", subtitle: "Manage trips with ease" },
    { title: "Track Expenses", subtitle: "Keep your budget on track" }
  ];

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="absolute bottom-20 left-8 text-white">
      <h3 className="text-2xl font-bold mb-2">{slides[currentSlide].title}</h3>
      <p className="text-sm opacity-80 mb-4">{slides[currentSlide].subtitle}</p>
      <div className="flex gap-2">
        <button 
          onClick={prevSlide}
          className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
          title="Previous"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </button>
        <button 
          onClick={nextSlide}
          className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
          title="Next"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      <div className="flex gap-1 mt-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-2 h-2 rounded-full transition-colors ${
              index === currentSlide ? 'bg-white' : 'bg-white/40'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function handleLogin(e) {
    e.preventDefault();
    
    // Basic validation
    if (!form.email || !form.password) {
      setError('Please fill in all fields');
      return;
    }
    
    if (!form.email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    
    setLoading(true);
    setError('');

    setTimeout(() => {
      const user = DEMO_USERS[form.email];
      if (!user || user.password !== form.password) {
        setError('Invalid email or password.');
        setLoading(false);
        return;
      }

      // Success feedback
      localStorage.setItem('currentRole', user.role);
      localStorage.setItem('currentUser', JSON.stringify({ name: user.name, email: form.email }));
      localStorage.setItem('isAuthenticated', 'true');
      
      // Show success message briefly before redirect
      setError('');
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);
      
      setLoading(false);
    }, 1000);
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{background: 'linear-gradient(135deg, #d4a574 0%, #c49a6c 100%)'}}>
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden flex">
        {/* Left Panel - Login Form */}
        <div className="w-full lg:w-1/2 p-12 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Hello Again!</h1>
              <p className="text-gray-600">Let's get started with your travel management</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => {
                  setForm({...form, email: e.target.value});
                  if (error) setError(''); // Clear error on input change
                }}
                className="w-full px-4 py-4 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all text-gray-900 placeholder-gray-500"
                placeholder="Email"
                autoComplete="email"
              />

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => {
                    setForm({...form, password: e.target.value});
                    if (error) setError(''); // Clear error on input change
                  }}
                  className="w-full px-4 py-4 pr-12 bg-gray-50 border-0 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all text-gray-900 placeholder-gray-500"
                  placeholder="Password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={showPassword ? "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" : "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"} />
                  </svg>
                </button>
              </div>
              <div className="text-right">
                <button 
                  type="button" 
                  onClick={() => {
                    const email = prompt('Enter your email address for password recovery:');
                    if (email) {
                      alert(`Password recovery instructions have been sent to ${email}`);
                    }
                  }}
                  className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Recovery Password
                </button>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <span className="text-red-700 text-sm">{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 text-white rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </div>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          </div>
        </div>
        
        {/* Right Panel - Illustration */}
        <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-400 via-pink-400 to-orange-300">
            <div className="absolute inset-0">
              <div className="relative w-full h-full">
                <div className="absolute top-16 right-20 w-24 h-24 bg-yellow-200 rounded-full opacity-80" />
                <div className="absolute bottom-0 left-0 w-full h-2/3">
                  <svg viewBox="0 0 400 300" className="w-full h-full">
                    <path d="M0,300 L0,200 L100,100 L200,150 L300,80 L400,120 L400,300 Z" fill="#6366f1" opacity="0.8" />
                    <path d="M0,300 L0,220 L80,140 L160,180 L240,120 L320,160 L400,140 L400,300 Z" fill="#8b5cf6" opacity="0.7" />
                    <path d="M0,300 L0,250 L60,180 L140,220 L220,160 L300,200 L380,180 L400,300 Z" fill="#a855f7" opacity="0.6" />
                  </svg>
                </div>
                <div className="absolute bottom-8 left-16">
                  <div className="w-2 h-16 bg-gray-800 rounded-full" />
                  <div className="absolute -top-8 -left-3 w-8 h-12 bg-gray-700 rounded-full" />
                </div>
                <div className="absolute bottom-12 left-32">
                  <div className="w-1.5 h-12 bg-gray-800 rounded-full" />
                  <div className="absolute -top-6 -left-2 w-6 h-8 bg-gray-700 rounded-full" />
                </div>
                <div className="absolute bottom-6 right-24">
                  <div className="w-2 h-20 bg-gray-800 rounded-full" />
                  <div className="absolute -top-10 -left-4 w-10 h-16 bg-gray-700 rounded-full" />
                </div>
                <div className="absolute top-1/3 left-1/3 text-white text-2xl opacity-60 animate-pulse">✈️</div>
                <IllustrationCarousel />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}