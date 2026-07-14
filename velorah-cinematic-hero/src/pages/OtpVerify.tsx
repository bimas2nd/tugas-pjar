import { useState, useRef, useEffect, type KeyboardEvent, type ClipboardEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const OTP_LENGTH = 6;

export default function OtpVerify() {
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(300);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const { verifyOtp, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state as any)?.email;

  useEffect(() => {
    if (!email) navigate('/login');
  }, [email, navigate]);

  useEffect(() => {
    if (timer <= 0) return;
    const int = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(int);
  }, [timer]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);

    if (value && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeydown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const data = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    const next = [...otp];
    data.split('').forEach((ch, i) => { next[i] = ch; });
    setOtp(next);
    const idx = Math.min(data.length, OTP_LENGTH - 1);
    inputsRef.current[idx]?.focus();
  };

  const handleSubmit = async () => {
    const code = otp.join('');
    if (code.length !== OTP_LENGTH) {
      toast.error('Please enter the complete 6-digit code.');
      return;
    }
    setLoading(true);
    try {
      const ok = await verifyOtp(email, code);
      if (ok) {
        toast.success('Welcome to Biams.');
        navigate('/dashboard', { replace: true });
      } else {
        toast.error('Invalid or expired code.');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setTimer(300);
    try {
      await login(email, '');
      toast.success('New code sent.');
    } catch (err: any) {
      toast.error('Failed to resend code.');
    }
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#001325]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#001f33] via-[#002a45] to-[#001f33]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.03)_0%,transparent_70%)]" />
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-white/[0.02] blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-white/[0.02] blur-[120px]" />

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="text-center mb-10 animate-[fade-rise_0.6s_ease-out_both]">
          <a href="/" className="display-font text-5xl tracking-tight text-white hover:opacity-90 transition-opacity">
            Biams<sup className="text-xs ml-0.5">®</sup>
          </a>
          <p className="mt-3 text-sm text-gray-500 tracking-wide">enter your verification code</p>
          <p className="mt-1 text-xs text-gray-600">sent to {email?.replace(/(.{2}).+(@.+)/, '$1***$2')}</p>
        </div>

        <div className="liquid-glass rounded-3xl p-8 sm:p-10 animate-[fade-rise_0.6s_ease-out_0.15s_both]">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-8">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputsRef.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeydown(i, e)}
                onPaste={i === 0 ? handlePaste : undefined}
                className="w-11 h-14 sm:w-13 sm:h-16 bg-white/[0.04] border border-white/[0.1] rounded-xl text-center text-2xl text-white font-mono focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all"
              />
            ))}
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading || otp.some((d) => !d)}
            className="liquid-glass w-full rounded-full py-4 text-sm text-white font-medium tracking-wide transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Verify & Enter
                <ArrowUpRight className="w-4 h-4 text-white/80" />
              </>
            )}
          </button>

          <div className="mt-6 flex items-center justify-between text-xs">
            <span className="text-gray-500 font-mono">{formatTime(timer)}</span>
            <button
              onClick={handleResend}
              disabled={timer > 0}
              className="text-gray-400 hover:text-white transition-colors disabled:text-gray-700 disabled:cursor-not-allowed"
            >
              Resend code
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
