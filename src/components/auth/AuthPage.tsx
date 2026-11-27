import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Layers, ShieldCheck, CheckCircle2, ArrowRight, Eye, EyeOff, Sparkles, BookOpen, User, Lock, Mail } from 'lucide-react';

interface AuthPageProps {
  onSuccess?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = () => {
  const { login, register, loginWithGoogle } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [generalMessage, setGeneralMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});
    setGeneralMessage(null);

    if (isLoginMode) {
      const res = login(email, password, rememberMe);
      if (!res.success && res.errors) {
        setFormErrors(res.errors);
      }
    } else {
      const res = register(firstName, lastName, email, password, confirmPassword);
      if (!res.success && res.errors) {
        setFormErrors(res.errors);
      }
    }
  };

  const handleDemoLogin = (emailPreset: string, passwordPreset: string) => {
    setEmail(emailPreset);
    setPassword(passwordPreset);
    const res = login(emailPreset, passwordPreset, true);
    if (!res.success && res.errors) {
      setFormErrors(res.errors);
    }
  };

  return (
    <div className="min-h-screen bg-[#141518] text-[#e1e3e8] flex flex-col justify-between selection:bg-[#007acc] selection:text-white">
      {/* Top Header */}
      <header className="border-b border-[#2d3039] bg-[#1a1b1f] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded bg-[#da291c] flex items-center justify-center font-bold text-white shadow-md shadow-red-950/40">
            <span className="text-xl tracking-tighter">A</span>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-lg text-white tracking-wide">AutoCAD</span>
              <span className="bg-[#007acc]/20 border border-[#007acc]/40 text-[#40a9ff] text-xs px-2 py-0.5 rounded font-mono">
                Learning Platform
              </span>
            </div>
            <p className="text-xs text-[#8c91a0]">Interactive Software Simulator & CAD Video Curriculum</p>
          </div>
        </div>

        <div className="flex items-center space-x-4 text-xs text-[#9aa0ae]">
          <div className="flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-[#52c41a]" />
            <span>Autodesk-Style Simulation Environment</span>
          </div>
        </div>
      </header>

      {/* Main Authentication Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-[#1e2025] border border-[#2d313a] rounded-xl overflow-hidden shadow-2xl">
          {/* Left Column: Visual & Value Props */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#1a1c22] via-[#21242d] to-[#171920] p-8 border-b lg:border-b-0 lg:border-r border-[#2c303a] flex flex-col justify-between relative overflow-hidden">
            {/* Background CAD Grid simulation graphics */}
            <div className="absolute inset-0 bg-cad-grid opacity-30 pointer-events-none" />
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#007acc]/10 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-[#007acc]/15 border border-[#007acc]/30 rounded-full text-xs text-[#38bdf8]">
                <Sparkles className="w-3.5 h-3.5 text-[#38bdf8]" />
                <span>Hands-on CAD Simulator</span>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight leading-snug">
                  Master AutoCAD by exploring the real software interface.
                </h2>
                <p className="text-sm text-[#9aa0ae] mt-2 leading-relaxed">
                  Learn through interactive simulations, dynamic tool exploration, command line practice, and structured video tutorials.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                {[
                  {
                    title: 'Authentic AutoCAD Desktop UI',
                    desc: 'Ribbon toolbar, command line, status bar, and properties palette.',
                  },
                  {
                    title: 'Dynamic Tool Explorer',
                    desc: 'Discover all tool variations (Center Radius, 2P, 3P, TTR, and more).',
                  },
                  {
                    title: 'In-Workspace Video Tutorials',
                    desc: 'Watch step-by-step videos inside the drawing area without leaving.',
                  },
                  {
                    title: 'Interactive Command Line',
                    desc: 'Type real AutoCAD shortcuts (C, L, REC, TR) with smart suggestions.',
                  },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start space-x-3 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-[#38bdf8] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-white block">{item.title}</span>
                      <span className="text-[#8c92a2]">{item.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Demo Login Preset Box */}
            <div className="relative z-10 mt-8 pt-6 border-t border-[#2e323e]">
              <p className="text-xs font-semibold text-[#8c92a2] uppercase tracking-wider mb-2">
                Quick Demo Access:
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('alex.mercer@autocadlearn.com', 'Demo123!')}
                  className="flex-1 bg-[#282b34] hover:bg-[#323642] text-xs py-2 px-3 rounded border border-[#3b4050] text-white flex items-center justify-center space-x-2 transition"
                >
                  <User className="w-3.5 h-3.5 text-[#38bdf8]" />
                  <span>Student: Alex Mercer</span>
                </button>
                <button
                  type="button"
                  onClick={() => loginWithGoogle('rencygabiana@gmail.com', 'Rency Gabiana')}
                  className="flex-1 bg-[#007acc]/20 hover:bg-[#007acc]/30 text-xs py-2 px-3 rounded border border-[#007acc]/50 text-[#60a5fa] flex items-center justify-center space-x-2 transition font-medium"
                >
                  <span>1-Click Rency Google</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Form */}
          <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
            {/* Tab switch between Login and Register */}
            <div className="flex border-b border-[#2d313c] mb-6">
              <button
                type="button"
                onClick={() => {
                  setIsLoginMode(true);
                  setFormErrors({});
                }}
                className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition ${
                  isLoginMode
                    ? 'border-[#007acc] text-white'
                    : 'border-transparent text-[#838996] hover:text-[#c4c8d3]'
                }`}
              >
                Sign In to Platform
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLoginMode(false);
                  setFormErrors({});
                }}
                className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition ${
                  !isLoginMode
                    ? 'border-[#007acc] text-white'
                    : 'border-transparent text-[#838996] hover:text-[#c4c8d3]'
                }`}
              >
                Create Student Account
              </button>
            </div>

            {/* Google Authentication Button */}
            <div className="mb-5">
              <button
                type="button"
                onClick={() => loginWithGoogle()}
                className="w-full flex items-center justify-center space-x-3 py-2.5 px-4 bg-[#262831] hover:bg-[#2e313c] border border-[#3c4150] rounded-lg text-sm font-medium text-white transition shadow-sm"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>{isLoginMode ? 'Continue with Google' : 'Sign up with Google'}</span>
              </button>
            </div>

            <div className="relative flex items-center justify-center my-4">
              <div className="border-t border-[#2e323e] w-full" />
              <span className="bg-[#1e2025] px-3 text-xs text-[#838996] uppercase tracking-wider relative z-10">
                Or continue with email
              </span>
            </div>

            {/* General form error notice */}
            {formErrors.general && (
              <div className="mb-4 p-3 bg-red-950/40 border border-red-800/60 rounded-md text-xs text-red-200">
                {formErrors.general}
              </div>
            )}

            {/* Registration / Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLoginMode && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#abb1c0] mb-1">
                      First Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="e.g. John"
                      className="w-full bg-[#17181c] border border-[#353945] rounded-lg px-3 py-2 text-sm text-white placeholder-[#5d6373] focus:outline-none focus:border-[#007acc] focus:ring-1 focus:ring-[#007acc]"
                    />
                    {formErrors.firstName && (
                      <p className="text-[11px] text-red-400 mt-1">{formErrors.firstName}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#abb1c0] mb-1">
                      Last Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="e.g. Smith"
                      className="w-full bg-[#17181c] border border-[#353945] rounded-lg px-3 py-2 text-sm text-white placeholder-[#5d6373] focus:outline-none focus:border-[#007acc] focus:ring-1 focus:ring-[#007acc]"
                    />
                    {formErrors.lastName && (
                      <p className="text-[11px] text-red-400 mt-1">{formErrors.lastName}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Email Address */}
              <div>
                <label className="block text-xs font-medium text-[#abb1c0] mb-1">
                  Email Address <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#697082] absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full bg-[#17181c] border border-[#353945] rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-[#5d6373] focus:outline-none focus:border-[#007acc] focus:ring-1 focus:ring-[#007acc]"
                  />
                </div>
                {formErrors.email && (
                  <p className="text-[11px] text-red-400 mt-1">{formErrors.email}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-[#abb1c0]">
                    Password <span className="text-red-400">*</span>
                  </label>
                  {isLoginMode && (
                    <button
                      type="button"
                      onClick={() => setShowForgotPasswordModal(true)}
                      className="text-xs text-[#007acc] hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#697082] absolute left-3 top-2.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#17181c] border border-[#353945] rounded-lg pl-9 pr-10 py-2 text-sm text-white placeholder-[#5d6373] focus:outline-none focus:border-[#007acc] focus:ring-1 focus:ring-[#007acc]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-[#697082] hover:text-[#c4c8d3]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {formErrors.password && (
                  <p className="text-[11px] text-red-400 mt-1">{formErrors.password}</p>
                )}
              </div>

              {/* Confirm Password (Registration only) */}
              {!isLoginMode && (
                <div>
                  <label className="block text-xs font-medium text-[#abb1c0] mb-1">
                    Confirm Password <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#697082] absolute left-3 top-2.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#17181c] border border-[#353945] rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-[#5d6373] focus:outline-none focus:border-[#007acc] focus:ring-1 focus:ring-[#007acc]"
                    />
                  </div>
                  {formErrors.confirmPassword && (
                    <p className="text-[11px] text-red-400 mt-1">{formErrors.confirmPassword}</p>
                  )}
                </div>
              )}

              {/* Remember Me */}
              {isLoginMode && (
                <div className="flex items-center space-x-2 pt-1">
                  <input
                    id="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded bg-[#17181c] border-[#3b4050] text-[#007acc] focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="remember-me" className="text-xs text-[#9aa0ae] cursor-pointer">
                    Remember me on this browser
                  </label>
                </div>
              )}

              {/* Submit CTA Button */}
              <button
                type="submit"
                className="w-full mt-2 bg-[#007acc] hover:bg-[#0062a3] text-white py-2.5 px-4 rounded-lg font-medium text-sm flex items-center justify-center space-x-2 transition shadow-md shadow-sky-950/40"
              >
                <span>{isLoginMode ? 'Sign In to Learning Dashboard' : 'Complete Registration'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Toggle link below form */}
            <div className="mt-6 text-center text-xs text-[#8c92a2]">
              {isLoginMode ? (
                <p>
                  Don't have an account yet?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoginMode(false);
                      setFormErrors({});
                    }}
                    className="text-[#007acc] hover:underline font-medium"
                  >
                    Create an Account
                  </button>
                </p>
              ) : (
                <p>
                  Already registered?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoginMode(true);
                      setFormErrors({});
                    }}
                    className="text-[#007acc] hover:underline font-medium"
                  >
                    Log In to your Account
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-[#1f2127] border border-[#343844] rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-semibold text-white">Reset Account Password</h3>
            <p className="text-xs text-[#9aa0ae]">
              Enter your email address and we'll generate an educational password recovery link.
            </p>
            {forgotSent ? (
              <div className="p-3 bg-emerald-950/50 border border-emerald-700/50 text-xs text-emerald-200 rounded">
                Reset link sent to <span className="font-mono">{forgotEmail}</span>! You can log in using demo password: <span className="font-mono">Demo123!</span>
              </div>
            ) : (
              <div>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-[#17181c] border border-[#353945] rounded-lg px-3 py-2 text-sm text-white placeholder-[#5d6373] focus:outline-none focus:border-[#007acc]"
                />
              </div>
            )}
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowForgotPasswordModal(false);
                  setForgotSent(false);
                }}
                className="px-3 py-1.5 text-xs text-[#8c92a2] hover:text-white"
              >
                Close
              </button>
              {!forgotSent && (
                <button
                  type="button"
                  onClick={() => {
                    if (forgotEmail.trim()) setForgotSent(true);
                  }}
                  className="px-4 py-1.5 bg-[#007acc] text-xs font-medium text-white rounded hover:bg-[#0062a3]"
                >
                  Send Recovery Link
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-[#252830] bg-[#17181c] px-6 py-3 text-center text-xs text-[#6e7484]">
        Educational AutoCAD Simulation & Curriculum Platform. Autodesk and AutoCAD are registered trademarks of Autodesk, Inc.
      </footer>
    </div>
  );
};
