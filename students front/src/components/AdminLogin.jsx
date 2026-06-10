import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    
    try {
      await login(email, password);
      // Wait for AuthContext to update the user state and handle token, then redirect
      setTimeout(() => {
        window.location.href = '/admin/dashboard';
      }, 500);
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex items-center justify-center p-4 relative overflow-hidden font-['Inter']">
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-[#FFFFFF] rounded-[24px] p-10 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] border border-[#F3F4F6]">
          <div className="text-center mb-10">
            <div className="inline-flex p-4 rounded-2xl bg-[#F0EFFE] mb-6">
              <svg className="w-8 h-8 text-[#6C63FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-[28px] font-bold text-[#111827] tracking-tight">Admin Portal</h2>
            <p className="text-[#6B7280] mt-2 text-[14px] font-medium">Secure Access Terminal</p>
          </div>

          {error && (
            <div className="bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] rounded-[12px] p-4 mb-8 text-[13px] font-medium text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[12px] font-bold text-[#6B7280] uppercase tracking-wider mb-2">Email Address</label>
              <input
                type="email"
                required
                className="w-full bg-[#F9FAFB] border border-[#F3F4F6] rounded-[12px] px-5 py-3.5 text-[#111827] placeholder-[#9CA3AF] focus:ring-2 focus:ring-[#6C63FF]/20 focus:border-[#6C63FF] outline-none transition-all duration-200"
                value={email}
                placeholder="admin@stutools.com"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-[12px] font-bold text-[#6B7280] uppercase tracking-wider mb-2">Master Password</label>
              <input
                type="password"
                required
                className="w-full bg-[#F9FAFB] border border-[#F3F4F6] rounded-[12px] px-5 py-3.5 text-[#111827] placeholder-[#9CA3AF] focus:ring-2 focus:ring-[#6C63FF]/20 focus:border-[#6C63FF] outline-none transition-all duration-200"
                value={password}
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#6C63FF] text-white font-bold py-4 rounded-[12px] shadow-[0_4px_14px_0_rgba(108,99,255,0.39)] hover:shadow-[0_6px_20px_rgba(108,99,255,0.23)] hover:bg-[#5B21B6] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-6 text-[15px]"
            >
              <span className="flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Authenticating...
                  </>
                ) : 'Authenticate Session'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
