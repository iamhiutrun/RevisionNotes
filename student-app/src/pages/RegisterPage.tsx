import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { API_CONFIG, API_ENDPOINTS } from '../constants/apiConstants';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH_REGISTER}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Store token and user info
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('userName', data.user.fullName);
      
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    // TODO: Implement Google OAuth
    localStorage.setItem('isAuthenticated', 'true');
    navigate('/');
  };

  return (
    <div className="bg-background-light text-[#1f2937] min-h-screen flex flex-col">
      {/* Top Navigation Bar */}
      <header className="w-full bg-white border-b border-[#f0f1f5] px-6 lg:px-10 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 text-[#111218] cursor-pointer">
            <div className="size-8 text-primary">
              <span className="material-symbols-outlined text-4xl">terminal</span>
            </div>
            <h2 className="text-[#111218] text-xl font-bold tracking-tight">CS Notes</h2>
          </Link>
          <Link
            to="/login"
            className="hidden sm:flex text-sm font-bold text-[#5f668c] hover:text-primary transition-colors"
          >
            Log in
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center py-10 px-4">
        <div className="w-full max-w-[520px] bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#eff0f6] overflow-hidden p-8 sm:p-10">
          {/* Heading */}
          <div className="text-center mb-8">
            <h1 className="text-[#111218] text-3xl sm:text-4xl font-black tracking-tight mb-3">
              Let's get started!
            </h1>
            <p className="text-[#5f668c] text-lg font-normal leading-relaxed">
              Create an account to save progress and unlock tests.
            </p>
          </div>

          {/* Form */}
          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            {/* Error Message */}
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Full Name Field */}
            <label className="flex flex-col gap-2">
              <span className="text-[#111218] text-sm font-bold uppercase tracking-wide">Full Name</span>
              <div className="relative">
                <input
                  className="form-input w-full rounded-xl border-2 border-[#e5e7eb] bg-background-light/50 h-12 px-4 text-base text-[#111218] placeholder:text-[#9ca3af] focus:outline-none focus:ring-0 focus:border-primary transition-colors"
                  placeholder="John Doe"
                  required
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-[#9ca3af] pointer-events-none text-[20px]">
                  person
                </span>
              </div>
            </label>

            {/* Email Field */}
            <label className="flex flex-col gap-2">
              <span className="text-[#111218] text-sm font-bold uppercase tracking-wide">Email</span>
              <div className="relative">
                <input
                  className="form-input w-full rounded-xl border-2 border-[#e5e7eb] bg-background-light/50 h-12 px-4 text-base text-[#111218] placeholder:text-[#9ca3af] focus:outline-none focus:ring-0 focus:border-primary transition-colors"
                  placeholder="student@example.com"
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-[#9ca3af] pointer-events-none text-[20px]">
                  mail
                </span>
              </div>
            </label>

            {/* Password Fields Row */}
            <div className="flex flex-col sm:flex-row gap-5">
              <label className="flex flex-col gap-2 flex-1">
                <span className="text-[#111218] text-sm font-bold uppercase tracking-wide">
                  Password
                </span>
                <div className="relative">
                  <input
                    className="form-input w-full rounded-xl border-2 border-[#e5e7eb] bg-background-light/50 h-12 px-4 text-base text-[#111218] placeholder:text-[#9ca3af] focus:outline-none focus:ring-0 focus:border-primary transition-colors"
                    placeholder="••••••••"
                    required
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
              </label>
              <label className="flex flex-col gap-2 flex-1">
                <span className="text-[#111218] text-sm font-bold uppercase tracking-wide">
                  Confirm
                </span>
                <div className="relative">
                  <input
                    className="form-input w-full rounded-xl border-2 border-[#e5e7eb] bg-background-light/50 h-12 px-4 text-base text-[#111218] placeholder:text-[#9ca3af] focus:outline-none focus:ring-0 focus:border-primary transition-colors"
                    placeholder="••••••••"
                    required
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  />
                </div>
              </label>
            </div>

            {/* Submit Button */}
            <button
              className="mt-4 w-full h-12 bg-primary hover:bg-primary-dark text-white text-base font-bold rounded-xl shadow-md shadow-primary/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Creating Profile...</span>
                </>
              ) : (
                'Create Profile'
              )}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-4 py-2">
              <div className="h-px bg-[#e5e7eb] flex-1"></div>
              <span className="text-sm font-medium text-[#9ca3af]">OR</span>
              <div className="h-px bg-[#e5e7eb] flex-1"></div>
            </div>

            {/* Google Button */}
            <button
              className="w-full h-12 bg-white border-2 border-[#e5e7eb] hover:bg-[#f9fafb] text-[#111218] text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-3"
              type="button"
              onClick={handleGoogleSignup}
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
              Sign up with Google
            </button>
          </form>

          {/* Footer Link */}
          <div className="mt-8 text-center">
            <p className="text-[#5f668c] text-sm font-medium">
              Already have an account?
              <Link to="/login" className="text-primary font-bold hover:underline ml-1">
                Log in
              </Link>
            </p>
            <p className="text-[#9ca3af] text-xs mt-4">
              By joining, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
