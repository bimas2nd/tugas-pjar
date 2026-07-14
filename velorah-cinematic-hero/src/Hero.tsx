import { ArrowUpRight, Cloud, Shield, Film, Zap, Eye, Sparkles, Quote, ArrowDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';

const features = [
  {
    icon: Cloud,
    title: 'Secure Storage',
    desc: 'Your files encrypted and stored with enterprise-grade security. Accessible anytime, anywhere.',
    gradient: 'from-blue-400/20 to-cyan-400/10',
  },
  {
    icon: Shield,
    title: 'Smart Scan',
    desc: 'Automatic virus scanning and MIME validation keeps your workspace safe from threats.',
    gradient: 'from-emerald-400/20 to-teal-400/10',
  },
  {
    icon: Film,
    title: 'Cinema Streaming',
    desc: 'Upload and stream your video files directly in-browser with adaptive playback.',
    gradient: 'from-purple-400/20 to-pink-400/10',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    desc: 'Optimized transfer protocols with FTP/SFTP support for power users who need speed.',
    gradient: 'from-amber-400/20 to-orange-400/10',
  },
  {
    icon: Eye,
    title: 'Real-time Sync',
    desc: 'Live WebSocket notifications keep you updated the moment files are processed.',
    gradient: 'from-rose-400/20 to-red-400/10',
  },
];

const stats = [
  { label: 'Files Secured', value: '12K+' },
  { label: 'Active Users', value: '2.4K' },
  { label: 'Uptime', value: '99.9%' },
  { label: 'Avg. Upload', value: '< 2s' },
];

export default function Hero() {
  const navigate = useNavigate();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  return (
    <div className="relative w-full bg-[#001325] text-white overflow-x-hidden">
      {/* Subtle grain overlay */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '256px 256px',
        }}
      />

      {/* ───── HERO ───── */}
      <section ref={heroRef} className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden">
        <video autoPlay loop muted playsInline className="video-bg pointer-events-none">
          <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4" type="video/mp4" />
        </video>
        <div className="overlay" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#001325] via-[#001325]/40 to-transparent z-[1]" />

        {/* Mouse-follow glow */}
        <div
          className="pointer-events-none absolute z-[1] w-[600px] h-[600px] rounded-full opacity-30 blur-[120px] transition-all duration-700"
          style={{
            background: 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)',
            left: mousePos.x - 300,
            top: mousePos.y - 300,
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent z-[1]" />

        <Navbar />

        <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 max-w-7xl mx-auto w-full pt-28 sm:pt-32">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/8 bg-white/[0.03] text-[10px] uppercase tracking-[0.3em] text-gray-400 mb-8 animate-[fade-rise_0.8s_ease-out_both]">
            <Sparkles className="w-3 h-3" /> Digital Sanctum v1.0
          </div>

          <h1 className="display-font text-white text-5xl sm:text-7xl md:text-[110px] font-normal leading-[0.85] tracking-[-0.05em] max-w-[1000px] animate-[fade-rise_0.8s_ease-out_0.1s_both]">
            Where <span className="text-gray-400 italic font-normal">dreams</span> rise{' '}
            <br />
            <span className="text-gray-400 italic font-normal">through the silence.</span>
          </h1>

          <p className="max-w-2xl text-base sm:text-lg md:text-xl leading-relaxed text-gray-400 font-light mt-8 animate-[fade-rise_0.8s_ease-out_0.2s_both]">
            We're designing tools for deep thinkers, bold creators, and quiet rebels.
            Amid the chaos, we build digital spaces for sharp focus and inspired work.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 mt-10 animate-[fade-rise_0.8s_ease-out_0.3s_both]">
            <button
              onClick={() => navigate('/register')}
              className="group cursor-pointer rounded-full px-10 py-4 sm:px-14 sm:py-5 text-sm sm:text-base text-white font-medium tracking-wide transition-all duration-500 hover:scale-[1.04] flex items-center gap-2 relative overflow-hidden bg-white/[0.04] border border-white/15 hover:bg-white/[0.08]"
            >
              <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-white/[0.03] to-transparent" />
              <span className="relative">Get Started</span>
              <ArrowUpRight className="relative w-4 h-4 text-white/70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="group cursor-pointer rounded-full px-10 py-4 sm:px-14 sm:py-5 text-sm sm:text-base text-gray-400 font-medium tracking-wide border border-white/8 hover:border-white/20 hover:text-white transition-all duration-300"
            >
              Sign In
            </button>
          </div>
        </main>

        {/* Scroll indicator */}
        <div className="relative z-10 flex flex-col items-center pb-8 animate-[fade-rise_0.8s_ease-out_0.6s_both]">
          <div className="w-px h-8 bg-gradient-to-b from-white/20 to-transparent" />
          <ArrowDown className="w-3.5 h-3.5 text-white/30 mt-2 animate-bounce" />
        </div>
      </section>

      {/* ───── STATS BAND ───── */}
      <section className="relative z-10 -mt-16 pb-20 sm:pb-28">
        <div className="max-w-5xl mx-auto px-6 sm:px-12">
          <div className="liquid-glass rounded-2xl sm:rounded-3xl p-8 sm:p-12">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 sm:gap-12">
              {stats.map((s, i) => (
                <div key={s.label} className="text-center" style={{ animation: `fade-rise 0.5s ease-out ${i * 0.1}s both` }}>
                  <div className="display-font text-3xl sm:text-4xl text-white tracking-tight">{s.value}</div>
                  <div className="text-[10px] uppercase tracking-[0.25em] text-gray-500 mt-2">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───── FEATURES ───── */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 pb-28 sm:pb-36">
        <div className="text-center mb-16 sm:mb-24">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-5">Capabilities</p>
          <h2 className="display-font text-4xl sm:text-6xl md:text-7xl text-white leading-[0.95] tracking-[-0.04em]">
            Built for the <span className="text-gray-400 italic font-normal">focused</span>
          </h2>
          <p className="mt-5 text-sm sm:text-base text-gray-500 max-w-xl mx-auto leading-relaxed">
            Every feature crafted with intention. No clutter. No noise.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 sm:gap-5">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="group liquid-glass rounded-2xl p-8 sm:p-10 transition-all duration-500 hover:-translate-y-1.5 hover:bg-white/[0.06] cursor-default w-full sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] min-w-[280px] max-w-[400px]"
              style={{ animation: `fade-rise 0.6s ease-out ${i * 0.08}s both` }}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500`}>
                <f.icon className="w-5 h-5 text-white/80" strokeWidth={1.2} />
              </div>
              <h3 className="display-font text-2xl text-white mb-3 tracking-tight">{f.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───── HOW IT WORKS ───── */}
      <section id="how-it-works" className="relative z-10 max-w-6xl mx-auto px-6 sm:px-12 pb-28 sm:pb-36">
        <div className="text-center mb-16 sm:mb-20">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-5">How It Works</p>
          <h2 className="display-font text-4xl sm:text-6xl md:text-7xl text-white leading-[0.95] tracking-[-0.04em]">
            Three <span className="text-gray-400 italic font-normal">simple</span> steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {[
            { step: '01', title: 'Create Account', desc: 'Sign up in seconds. No credit card needed. Just your email and a password.', color: 'from-blue-400/20 to-cyan-400/10' },
            { step: '02', title: 'Upload Your Files', desc: 'Drag and drop any file. Our smart scanner validates and secures it automatically.', color: 'from-purple-400/20 to-pink-400/10' },
            { step: '03', title: 'Access Anywhere', desc: 'Stream, share, and manage your files in real-time from any device.', color: 'from-amber-400/20 to-orange-400/10' },
          ].map((item, i) => (
            <div key={item.step} className="text-center" style={{ animation: `fade-rise 0.6s ease-out ${i * 0.12}s both` }}>
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mx-auto mb-6`}>
                <span className="display-font text-2xl text-white/80">{item.step}</span>
              </div>
              <h3 className="display-font text-2xl text-white mb-3 tracking-tight">{item.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed max-w-xs mx-auto">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───── PHILOSOPHY ───── */}
      <section id="philosophy" className="relative z-10 pb-28 sm:pb-36">
        <div className="max-w-5xl mx-auto px-6 sm:px-12">
          <div className="relative liquid-glass rounded-3xl p-12 sm:p-16 md:p-24 text-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
            <Quote className="w-10 h-10 text-white/10 mx-auto mb-8" strokeWidth={1} />
            <h2 className="display-font text-3xl sm:text-4xl md:text-5xl text-white leading-[1.15] tracking-[-0.03em] max-w-3xl mx-auto">
              "In the quiet,{' '}
              <span className="text-gray-400 italic font-normal">ideas take shape.</span>
              <br />
              We build the space for that."
            </h2>
            <div className="mt-10 w-12 h-px bg-white/15 mx-auto" />
            <p className="mt-6 text-[10px] text-gray-500 uppercase tracking-[0.3em]">
              — The Biams Philosophy
            </p>
          </div>
        </div>
      </section>

      {/* ───── CTA ───── */}
      <section className="relative z-10 pb-32 sm:pb-40">
        <div className="max-w-4xl mx-auto px-6 sm:px-12">
          <div className="relative liquid-glass rounded-3xl p-12 sm:p-16 md:p-20 text-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] via-transparent to-transparent pointer-events-none" />
            <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-5 relative">Ready?</p>
            <h2 className="display-font text-3xl sm:text-5xl md:text-6xl text-white leading-[1.1] tracking-[-0.04em] mb-6 relative">
              Begin your journey
            </h2>
            <p className="text-gray-400 text-sm sm:text-base mb-10 max-w-sm mx-auto leading-relaxed relative">
              Create your account and step into a space built for your craft.
            </p>
            <button
              onClick={() => navigate('/register')}
              className="group cursor-pointer rounded-full px-10 py-4 sm:px-14 sm:py-5 text-sm sm:text-base text-white font-medium tracking-wide transition-all duration-500 hover:scale-[1.04] flex items-center gap-2 mx-auto relative overflow-hidden bg-white/[0.04] border border-white/15 hover:bg-white/[0.08]"
            >
              <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-white/[0.03] to-transparent" />
              <span className="relative">Start Your Journey</span>
              <ArrowUpRight className="relative w-4 h-4 text-white/70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
            </button>
          </div>
        </div>
      </section>

      {/* ───── FOOTER ───── */}
      <footer className="relative z-10 border-t border-white/5 px-6 sm:px-12 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-5">
          <a
            href="/"
            className="display-font text-xl text-white/30 hover:text-white/50 transition-colors"
          >
            Biams<sup className="text-[8px]">®</sup>
          </a>
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
            <span className="text-[10px] uppercase tracking-[0.25em] text-gray-600">© 2026 Biams Collective</span>
            <div className="hidden sm:block w-px h-4 bg-white/8" />
            <span className="text-[10px] uppercase tracking-[0.25em] text-gray-600">Crafted for the focused</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
