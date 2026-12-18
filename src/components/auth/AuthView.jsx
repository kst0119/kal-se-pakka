import React, { useState } from 'react';
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Sun,
  Moon,
  Clock,
  Flame,
  Zap,
  Eye,
  EyeOff,
  Rocket,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Button from '../common/Button';
import { getInputClasses } from '../common/FormControls';

const AuthView = ({ initialMode = 'login', onBackToLanding }) => {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup' | 'forgot'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isEmailPending, setIsEmailPending] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { login, signup, loginAsGuest, resetPassword } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();

  // Switch between login / signup / forgot
  const switchMode = (newMode) => {
    setMode(newMode);
    setErrorMsg('');
    setSuccessMsg('');
    setIsEmailPending(false);
    setPassword('');
    setConfirmPassword('');
  };

  // Validation
  const validateForm = () => {
    setErrorMsg('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }

    if (mode === 'signup') {
      if (!fullName.trim()) {
        setErrorMsg('Please enter your full name.');
        return false;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters long.');
        return false;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match. Double-check and try again!');
        return false;
      }
    }

    if (mode === 'login' && !password) {
      setErrorMsg('Please enter your password.');
      return false;
    }

    return true;
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    setIsEmailPending(false);

    try {
      if (mode === 'login') {
        const result = await login(email.trim(), password);
        if (!result.success) {
          const rawErr = result.error?.message || '';
          if (result.isEmailNotConfirmed || rawErr.toLowerCase().includes('email not confirmed')) {
            setIsEmailPending(true);
            setErrorMsg('Supabase email confirmation is enabled for this project. If you have not verified your email, click "Enter Instant Demo Mode" below to use the full application immediately!');
          } else if (rawErr.toLowerCase().includes('invalid login credentials')) {
            setErrorMsg('Invalid email or password. Check for typos!');
          } else {
            setErrorMsg(rawErr || 'Failed to sign in. Please try again.');
          }
        }
      } else if (mode === 'signup') {
        const result = await signup({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        });

        if (!result.success) {
          const rawErr = result.error?.message || '';
          if (rawErr.toLowerCase().includes('already registered')) {
            setErrorMsg('An account with this email already exists. Try logging in!');
          } else {
            setErrorMsg(rawErr || 'Failed to create account.');
          }
        } else {
          if (result.isEmailConfirmationRequired) {
            setIsEmailPending(true);
            setSuccessMsg(
              'Account created! Note: Supabase email verification is required. If you cannot verify right now, jump into Instant Demo Mode below!'
            );
          } else {
            setSuccessMsg('Account created successfully! Logging you in...');
          }
        }
      } else if (mode === 'forgot') {
        const result = await resetPassword(email.trim());
        if (!result.success) {
          setErrorMsg(result.error?.message || 'Failed to dispatch password reset email.');
        } else {
          setSuccessMsg(
            'Password reset instructions sent! Check your inbox and spam folder.'
          );
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInstantDemo = () => {
    loginAsGuest(fullName.trim() || 'Demo Student');
  };

  return (
    <div className="min-h-screen bg-cream-100 dark:bg-charcoal-900 text-charcoal-900 dark:text-cream-50 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 relative transition-colors duration-200">
      
      {/* Top Controls: Back button & Theme Toggle */}
      <div className="w-full max-w-5xl flex items-center justify-between mb-6 z-10">
        {onBackToLanding ? (
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-charcoal-600 dark:text-cream-200 hover:text-coral-500 dark:hover:text-coral-400 transition-colors p-2 rounded-xl bg-white/70 dark:bg-charcoal-850/70 border border-cream-300 dark:border-charcoal-750 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 cursor-pointer shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={toggleTheme}
          className="p-2.5 rounded-xl border border-cream-300 dark:border-charcoal-700 bg-white dark:bg-charcoal-850 text-charcoal-700 dark:text-cream-100 hover:border-coral-500 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 cursor-pointer shadow-sm"
          title={isDark ? 'Switch to Warm Cream Light Mode' : 'Switch to Dark Charcoal Mode'}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-charcoal-700" />}
        </button>
      </div>

      {/* Main Container Card */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10">
        
        {/* Left Side: Brand Narrative & Key Highlights */}
        <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
          <div>
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-coral-500 flex items-center justify-center text-white font-black text-2xl shadow-coral-glow">
                <span>⏳</span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="text-2xl font-black text-charcoal-950 dark:text-white tracking-tight">
                    KAL SE PAKKA
                  </h1>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-lime-400 text-charcoal-950 shadow-sm">
                    DSA PRO
                  </span>
                </div>
                <p className="text-xs text-charcoal-500 dark:text-charcoal-400 font-medium">
                  Smart Procrastination & Task Management
                </p>
              </div>
            </div>

            <p className="text-sm text-charcoal-600 dark:text-charcoal-300 font-medium leading-relaxed mt-2">
              Say goodbye to endless delay cycles. Schedule tasks with a real binary Max Heap, dynamic delay penalties, and Supabase cloud persistence.
            </p>
          </div>

          {/* Highlights */}
          <div className="space-y-3 pt-1">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white dark:bg-charcoal-850 border border-cream-200 dark:border-charcoal-750 shadow-sm">
              <div className="p-2 rounded-xl bg-coral-500/10 text-coral-500 shrink-0">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-charcoal-950 dark:text-white">
                  Custom Max Heap Priority Engine
                </h4>
                <p className="text-[11px] text-charcoal-500 dark:text-charcoal-400 mt-0.5">
                  Dynamically balances <code className="text-coral-500 font-bold font-mono">Urgency</code>, <code className="text-amber-500 font-bold font-mono">Importance</code>, and <code className="text-lime-600 dark:text-lime-400 font-bold font-mono">Effort</code>.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white dark:bg-charcoal-850 border border-cream-200 dark:border-charcoal-750 shadow-sm">
              <div className="p-2 rounded-xl bg-lime-400/20 text-lime-800 dark:text-lime-400 shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-charcoal-950 dark:text-white">
                  Mathematical Procrastination Score
                </h4>
                <p className="text-[11px] text-charcoal-500 dark:text-charcoal-400 mt-0.5">
                  Tracks overdue backlog and delay taxes with real telemetry.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white dark:bg-charcoal-850 border border-cream-200 dark:border-charcoal-750 shadow-sm">
              <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-charcoal-950 dark:text-white">
                  Full CRUD & O(1) Hash Map
                </h4>
                <p className="text-[11px] text-charcoal-500 dark:text-charcoal-400 mt-0.5">
                  Add, edit, delete, postpone, and complete tasks with instant synchronization.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Demo Option for instant access */}
          <div className="p-4 rounded-2xl bg-lime-400/10 border border-lime-400/30 flex items-center justify-between gap-3 shadow-sm">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-charcoal-900 dark:text-cream-100 flex items-center gap-1.5">
                <Rocket className="w-3.5 h-3.5 text-lime-500" />
                <span>Instant Demo Access</span>
              </div>
              <p className="text-[11px] text-charcoal-500 dark:text-charcoal-400">
                No sign-up or email confirmation needed to test the full system.
              </p>
            </div>
            <Button
              variant="lime"
              size="sm"
              onClick={handleInstantDemo}
              className="shrink-0"
            >
              Try Demo
            </Button>
          </div>
        </div>

        {/* Right Side: Auth Form Card */}
        <div className="lg:col-span-7">
          <div className="bg-white dark:bg-charcoal-850 rounded-3xl border border-cream-300 dark:border-charcoal-750 p-6 sm:p-8 shadow-card-light dark:shadow-card-dark transition-colors">
            
            {/* Header Tabs (Login / Signup) */}
            <div className="mb-6">
              {mode === 'forgot' ? (
                <div className="border-b border-cream-200 dark:border-charcoal-800 pb-3">
                  <h2 className="text-xl font-black text-charcoal-950 dark:text-white tracking-tight">
                    Reset Your Password
                  </h2>
                  <p className="text-xs text-charcoal-500 dark:text-charcoal-400 mt-0.5">
                    Enter your email to receive recovery instructions
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between mb-4 border-b border-cream-200 dark:border-charcoal-800 pb-3">
                  <div>
                    <h2 className="text-xl font-black text-charcoal-950 dark:text-white tracking-tight">
                      {mode === 'login' ? 'Welcome Back!' : 'Create an Account'}
                    </h2>
                    <p className="text-xs text-charcoal-500 dark:text-charcoal-400 mt-0.5">
                      {mode === 'login'
                        ? 'Sign in to access your priority queue'
                        : 'Ready to beat procrastination for good?'}
                    </p>
                  </div>

                  <div className="flex bg-cream-200 dark:bg-charcoal-800 p-1 rounded-xl border border-cream-300 dark:border-charcoal-700">
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        mode === 'login'
                          ? 'bg-coral-500 text-white shadow-sm'
                          : 'text-charcoal-600 dark:text-charcoal-300 hover:text-charcoal-950 dark:hover:text-white'
                      }`}
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        mode === 'signup'
                          ? 'bg-coral-500 text-white shadow-sm'
                          : 'text-charcoal-600 dark:text-charcoal-300 hover:text-charcoal-950 dark:hover:text-white'
                      }`}
                    >
                      Signup
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Error Message Alert */}
            {errorMsg && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2 animate-fade-in font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {/* Success Message Alert */}
            {successMsg && (
              <div
                role="status"
                className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-start gap-2 animate-fade-in font-medium"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed">{successMsg}</span>
              </div>
            )}

            {/* Email Pending One-Click Demo Callout */}
            {isEmailPending && (
              <div className="mb-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
                <span>Want to test immediately without waiting for email verification?</span>
                <Button
                  variant="primary"
                  size="xs"
                  onClick={handleInstantDemo}
                  className="whitespace-nowrap shrink-0"
                >
                  Enter Demo Now 🚀
                </Button>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Full Name (Sign Up only) */}
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-full-name"
                    className="block text-xs font-bold text-charcoal-700 dark:text-cream-200 mb-1.5"
                  >
                    Full Name <span className="text-coral-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-full-name"
                      type="text"
                      placeholder="e.g. Aryan Sharma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className={getInputClasses({
                        className: 'dark:bg-charcoal-800 pl-10 pr-4 py-2.5 text-xs font-medium',
                      })}
                    />
                  </div>
                </div>
              )}

              {/* Email Input */}
              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-bold text-charcoal-700 dark:text-cream-200 mb-1.5"
                >
                  Email Address <span className="text-coral-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-email"
                    type="email"
                    placeholder="student@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className={getInputClasses({
                      className: 'dark:bg-charcoal-800 pl-10 pr-4 py-2.5 text-xs font-medium',
                    })}
                  />
                </div>
              </div>

              {/* Password Input */}
              {mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-bold text-charcoal-700 dark:text-cream-200"
                    >
                      Password <span className="text-coral-500">*</span>
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="link-underline text-[11px] text-coral-600 dark:text-coral-400 font-bold transition-colors cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder={mode === 'signup' ? 'Min 6 characters' : 'Enter your password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      className={getInputClasses({
                        className: 'dark:bg-charcoal-800 pl-10 pr-10 py-2.5 text-xs font-medium',
                      })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal-700 dark:hover:text-cream-200 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Confirm Password (Signup only) */}
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-xs font-bold text-charcoal-700 dark:text-cream-200 mb-1.5"
                  >
                    Confirm Password <span className="text-coral-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                      className={getInputClasses({
                        className: 'dark:bg-charcoal-800 pl-10 pr-10 py-2.5 text-xs font-medium',
                      })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal-700 dark:hover:text-cream-200 transition-colors cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={isLoading}
                  loadingText={
                    mode === 'login'
                      ? 'Signing in...'
                      : mode === 'signup'
                      ? 'Creating account...'
                      : 'Sending reset link...'
                  }
                  icon={ArrowRight}
                  iconPosition="right"
                  className="w-full"
                >
                  {mode === 'login'
                    ? 'Sign In with Supabase'
                    : mode === 'signup'
                    ? 'Create Account'
                    : 'Send Password Reset Link'}
                </Button>
              </div>

              {/* Divider */}
              <div className="relative my-4 flex items-center justify-center">
                <div className="border-t border-cream-200 dark:border-charcoal-800 w-full" />
                <span className="bg-white dark:bg-charcoal-850 px-3 text-[11px] font-bold text-charcoal-400 uppercase tracking-wider absolute">
                  OR
                </span>
              </div>

              {/* Instant Demo Access Button */}
              <button
                type="button"
                onClick={handleInstantDemo}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-cream-100 hover:bg-cream-200 dark:bg-charcoal-800 dark:hover:bg-charcoal-750 text-charcoal-800 dark:text-cream-100 font-bold text-xs border border-cream-300 dark:border-charcoal-700 transition-all cursor-pointer"
              >
                <Rocket className="w-4 h-4 text-coral-500" />
                <span>Continue as Guest (Instant Demo Mode)</span>
              </button>
            </form>

            {/* Bottom switcher */}
            <div className="mt-6 pt-4 border-t border-cream-200 dark:border-charcoal-800 text-center">
              {mode === 'login' && (
                <p className="text-xs text-charcoal-600 dark:text-charcoal-400">
                  Don't have an account yet?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="link-underline text-coral-500 font-extrabold transition-colors cursor-pointer"
                  >
                    Sign up now
                  </button>
                </p>
              )}

              {mode === 'signup' && (
                <p className="text-xs text-charcoal-600 dark:text-charcoal-400">
                  Already registered?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="link-underline text-coral-500 font-extrabold transition-colors cursor-pointer"
                  >
                    Sign in here
                  </button>
                </p>
              )}

              {mode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="link-underline inline-flex items-center gap-1.5 text-xs text-charcoal-600 dark:text-charcoal-300 hover:text-coral-500 font-bold transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back to Sign In</span>
                </button>
              )}
            </div>

          </div>
        </div>

      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-xs text-charcoal-500 dark:text-charcoal-400 z-10">
        KAL SE PAKKA • Powered by React, Vite, Tailwind & Supabase
      </div>
    </div>
  );
};

export default AuthView;
