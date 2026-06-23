import React, { useState } from 'react';
import { AuthStore, AuthenticatedUser } from '../lib/authStore';
import { 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  User, 
  Stethoscope, 
  Activity, 
  ShieldAlert, 
  CheckCircle2,
  Info
} from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: (user: AuthenticatedUser) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  // Input fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Status indicators
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showDemoCredentials, setShowDemoCredentials] = useState(true);

  // Forgot password flow state
  const [forgotEmail, setForgotEmail] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStatus, setForgotStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [forgotMessage, setForgotMessage] = useState('');

  // Local input validations
  const validateInputs = (): boolean => {
    setErrorMsg('');
    
    if (!email.trim()) {
      setErrorMsg('Email address is required.');
      return false;
    }
    
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }

    if (!password) {
      setErrorMsg('Password is required.');
      return false;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return false;
    }

    return true;
  };

  // Submit Handler
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateInputs()) return;

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const user = await AuthStore.login(email, password);
      AuthStore.setSession(user, rememberMe);
      setSuccessMsg(`Welcome, ${user.name}! Redirecting...`);
      
      // Small visual delay before transition
      setTimeout(() => {
        onLoginSuccess(user);
        setIsLoading(false);
      }, 800);
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please try again.');
      setIsLoading(false);
    }
  };

  // Fill credentials helper
  const handleUseDemoCreds = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    setErrorMsg('');
  };

  // Forgot Password submit handler
  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setForgotMessage('Please enter your registered email.');
      setForgotStatus('error');
      return;
    }

    setForgotStatus('loading');
    setTimeout(() => {
      if (forgotEmail.toLowerCase().trim() === 'sarah.jenkins@example.com' || forgotEmail.toLowerCase().trim() === 'doctor@example.com') {
        setForgotStatus('success');
        setForgotMessage(`Instructions containing manual reset tokens have been sent to ${forgotEmail}. Please search your mailbox!`);
      } else {
        setForgotStatus('error');
        setForgotMessage('Email not found. Try one of the clinical demo emails.');
      }
    }, 800);
  };

  return (
    <div className="flex select-none items-center justify-center bg-[#F1F5F9] font-sans h-full w-full relative" id="login_screen_container">
      {/* Background visual graphics */}
      <div className="absolute top-10 left-10 w-64 h-64 bg-blue-100 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-pulse pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 pointer-events-none" />

      {/* Main Login Card */}
      <div className="w-[500px] bg-white rounded-[32px] border border-slate-200/60 shadow-xl overflow-hidden p-8 z-10" id="login_card">
        {/* Header containing Logo */}
        <div className="flex flex-col items-center justify-center text-center pb-6 mb-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-md shadow-blue-200">
              <span className="text-2xl font-black">M</span>
            </div>
            <div className="text-left">
              <span className="text-xl font-black tracking-tight text-slate-800">MediTrack</span>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 leading-none">Health Companion</p>
            </div>
          </div>
          <h2 className="text-base font-black text-slate-800 mt-4">Welcome back to HIPAA Portal</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Please authenticate to access patient parameters & telemetry records</p>
        </div>

        {/* Notifications and messages */}
        {errorMsg && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-start gap-2.5 font-bold" id="login_error_alert">
            <ShieldAlert size={16} className="shrink-0 text-red-500 mt-0.5" />
            <span className="leading-tight">{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-xs flex items-start gap-2.5 font-bold" id="login_success_alert">
            <CheckCircle2 size={16} className="shrink-0 text-green-500 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form elements */}
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1.5 flex items-center gap-1">
              <Mail size={11} /> Registered Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                id="login_email_input"
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="w-full pl-3 pr-3 py-2.5 text-xs font-bold border border-slate-200 bg-slate-50/50 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-600 focus:bg-white placeholder-slate-400 transition"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 flex items-center gap-1">
                <Lock size={11} /> Secure Password
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-[10px] text-blue-600 hover:underline font-bold"
                id="forgot_password_trigger"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="login_password_input"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="w-full pl-3 pr-10 py-2.5 text-xs font-bold border border-slate-200 bg-slate-50/50 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-600 focus:bg-white placeholder-slate-400 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                id="password_visibility_toggle"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Remember me & submit */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                id="login_remember_checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isLoading}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/20"
              />
              <span className="text-[11px] font-bold text-slate-500">Remember my session</span>
            </label>
          </div>

          <button
            type="submit"
            id="login_submit_btn"
            disabled={isLoading}
            className={`w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-200/50 transition duration-150 flex items-center justify-center gap-2 cursor-pointer ${isLoading ? 'opacity-80 cursor-wait' : ''}`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>VERIFYING CLINICAL TOKENS...</span>
              </>
            ) : (
              <span>UNAUTHENTICATED SECURE LOG IN</span>
            )}
          </button>
        </form>

        {/* Demo Credentials Drawer */}
        {showDemoCredentials && (
          <div className="mt-6 pt-5 border-t border-slate-100" id="demo_credentials_panel">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Info size={11} className="text-blue-500" /> Authorized Roles Presets
              </span>
              <button 
                onClick={() => setShowDemoCredentials(false)}
                className="text-[9px] text-slate-400 hover:text-slate-600 font-bold"
              >
                Hide Preset
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              {/* Patient Selector */}
              <div 
                onClick={() => handleUseDemoCreds('sarah.jenkins@example.com')}
                className="flex flex-col p-2.5 border border-slate-200 hover:border-blue-500/50 hover:bg-blue-50/20 rounded-xl cursor-pointer transition text-left"
              >
                <span className="text-[10px] font-black text-slate-800 flex items-center gap-1">
                  <User size={10} className="text-blue-500" /> Patient Role
                </span>
                <span className="text-[9px] text-slate-500 font-medium">sarah.jenkins@example.com</span>
                <span className="text-[8px] text-gray-400 mt-1">Pass: password123</span>
              </div>

              {/* Doctor Selector */}
              <div 
                onClick={() => handleUseDemoCreds('doctor@example.com')}
                className="flex flex-col p-2.5 border border-slate-200 hover:border-violet-500/50 hover:bg-violet-50/20 rounded-xl cursor-pointer transition text-left"
              >
                <span className="text-[10px] font-black text-slate-800 flex items-center gap-1">
                  <Stethoscope size={10} className="text-violet-500" /> Doctor Role
                </span>
                <span className="text-[9px] text-slate-500 font-medium">doctor@example.com</span>
                <span className="text-[8px] text-gray-400 mt-1">Pass: password123</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" id="forgot_password_modal">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 shadow-2xl relative animate-fade-in">
            <button
              type="button"
              onClick={() => {
                setShowForgotModal(false);
                setForgotStatus('idle');
                setForgotMessage('');
                setForgotEmail('');
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-lg font-bold"
            >
              ×
            </button>

            <h3 className="text-base font-black text-slate-800 mb-2">Request Password Recovery</h3>
            <p className="text-xs text-slate-400 mb-4 font-medium">Enter your email and we'll check our mock index to retrieve password decryption tokens.</p>

            {forgotStatus === 'success' ? (
              <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-xs flex items-start gap-2.5 font-bold mb-4">
                <CheckCircle2 size={16} className="shrink-0 text-green-500 mt-0.5" />
                <span>{forgotMessage}</span>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                {forgotStatus === 'error' && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-start gap-2.5 font-bold">
                    <ShieldAlert size={16} className="shrink-0 text-red-500 mt-0.5" />
                    <span>{forgotMessage}</span>
                  </div>
                )}
                
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">Registered Email</label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                    className="w-full pl-3 pr-3 py-2 border border-slate-200 bg-slate-50/50 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-600 focus:bg-white transition animate-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotModal(false);
                      setForgotStatus('idle');
                      setForgotMessage('');
                      setForgotEmail('');
                    }}
                    className="flex-1 py-2 border border-slate-200 text-slate-600 font-extrabold text-xs rounded-xl hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={forgotStatus === 'loading'}
                    className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-md transition"
                  >
                    {forgotStatus === 'loading' ? 'Searching...' : 'Recover Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
