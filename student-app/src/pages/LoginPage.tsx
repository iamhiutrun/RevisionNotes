import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_CONFIG, API_ENDPOINTS } from '../constants/apiConstants';

export default function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH_LOGIN}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Store token and user info
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('userName', data.user.fullName);
      
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // TODO: Implement Google OAuth
    localStorage.setItem('isAuthenticated', 'true');
    navigate('/');
  };

  return (
    <div className="bg-background-light text-[#0d0f1c] min-h-screen flex flex-col font-display">
      <div className="flex flex-1 flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
        {/* Main Card Container */}
        <div className="w-full max-w-[480px] bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#e6e9f4] overflow-hidden">
          <div className="p-8 sm:p-10 flex flex-col gap-6">
            {/* Logo & Header Section */}
            <div className="flex flex-col items-center text-center gap-4">
              <div className="size-12 flex items-center justify-center rounded-xl bg-primary/10 text-primary">
                <span className="material-symbols-outlined text-4xl">terminal</span>
              </div>
              <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight text-[#0d0f1c]">Welcome Back!</h1>
                <p className="text-[#47569e] text-base font-normal">
                  Sign in to track your learning progress.
                </p>
              </div>
            </div>

            {/* Login Form */}
            <form className="flex flex-col gap-5 mt-2" onSubmit={handleSubmit}>
              {/* Error Message */}
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}

              {/* Email Field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[#0d0f1c] text-sm font-semibold ml-1" htmlFor="email">
                  Email Address
                </label>
                <input
                  className="form-input flex w-full resize-none overflow-hidden rounded-lg text-[#0d0f1c] focus:outline-0 focus:ring-2 focus:ring-primary/20 border border-[#ced2e9] bg-[#f8f9fc] focus:bg-white focus:border-primary h-12 placeholder:text-[#9ca3af] px-4 text-base transition-all duration-200"
                  id="email"
                  placeholder="student@example.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {/* Password Field */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[#0d0f1c] text-sm font-semibold" htmlFor="password">
                    Password
                  </label>
                  <a
                    href="#"
                    className="text-primary text-sm font-medium hover:underline hover:text-blue-700 transition-colors"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative w-full">
                  <input
                    className="form-input flex w-full resize-none overflow-hidden rounded-lg text-[#0d0f1c] focus:outline-0 focus:ring-2 focus:ring-primary/20 border border-[#ced2e9] bg-[#f8f9fc] focus:bg-white focus:border-primary h-12 placeholder:text-[#9ca3af] px-4 pr-12 text-base transition-all duration-200"
                    id="password"
                    placeholder="••••••••"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#47569e] hover:text-[#0d0f1c] transition-colors"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                className="w-full h-12 bg-primary hover:bg-blue-700 text-white font-bold rounded-lg transition-all duration-200 shadow-sm flex items-center justify-center mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    <span>Logging in...</span>
                  </>
                ) : (
                  'Log In'
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-[#e6e9f4]"></div>
              <span className="flex-shrink-0 mx-4 text-sm text-[#9ca3af] font-medium">or</span>
              <div className="flex-grow border-t border-[#e6e9f4]"></div>
            </div>

            {/* Google Button */}
            <button
              className="w-full h-12 bg-white border border-[#ced2e9] hover:bg-gray-50 text-[#0d0f1c] font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-3"
              type="button"
              onClick={handleGoogleLogin}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M23.766 12.2764C23.766 11.4607 23.6999 10.6406 23.5588 9.83807H12.24V14.4591H18.7217C18.4528 15.9494 17.5885 17.2678 16.323 18.1056V21.1039H20.19C22.4608 19.0139 23.766 15.9274 23.766 12.2764Z"
                  fill="#4285F4"
                ></path>
                <path
                  d="M12.2401 24.0008C15.4766 24.0008 18.2059 22.9382 20.1945 21.1039L16.3275 18.1055C15.2517 18.8375 13.8627 19.252 12.2445 19.252C9.11388 19.252 6.45946 17.1399 5.50705 14.3003H1.5166V17.3912C3.55371 21.4434 7.7029 24.0008 12.2401 24.0008Z"
                  fill="#34A853"
                ></path>
                <path
                  d="M5.50253 14.3003C5.00236 12.8099 5.00236 11.1961 5.50253 9.70575V6.61481H1.51649C-0.18551 10.0056 -0.18551 14.0004 1.51649 17.3912L5.50253 14.3003Z"
                  fill="#FBBC05"
                ></path>
                <path
                  d="M12.2401 4.74966C13.9509 4.7232 15.6044 5.36697 16.8434 6.54867L20.2695 3.12262C18.1001 1.0855 15.2208 -0.0344664 12.2401 0.000808666C7.7029 0.000808666 3.55371 2.55822 1.5166 6.61481L5.50264 9.70575C6.45064 6.86173 9.10947 4.74966 12.2401 4.74966Z"
                  fill="#EA4335"
                ></path>
              </svg>
              Continue with Google
            </button>

            {/* Footer Text */}
            <div className="text-center pt-2">
              <p className="text-[#47569e] text-sm">
                New here?
                <a
                  href="/register"
                  className="text-primary font-bold hover:underline hover:text-blue-700 ml-1"
                >
                  Create an account
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Background Decoration */}
        <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
          <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-3xl"></div>
        </div>
      </div>
    </div>
  );
}
