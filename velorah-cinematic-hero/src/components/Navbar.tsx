import { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isHero = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showGlass = !isHero || scrolled;

  const handleNav = (item: string) => {
    setIsMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        if (item !== 'Home') document.getElementById(item.toLowerCase().replace(/\s+/g, '-'))?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    if (item === 'Home') window.scrollTo({ top: 0, behavior: 'smooth' });
    else document.getElementById(item.toLowerCase().replace(/\s+/g, '-'))?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        showGlass
          ? 'bg-[#001325]/80 backdrop-blur-lg shadow-[0_1px_0_rgba(255,255,255,0.06)]'
          : 'bg-transparent'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 sm:px-12 py-4 sm:py-5 w-full">
        <a
          href="/"
          className="display-font text-3xl sm:text-4xl tracking-tight text-white hover:opacity-80 transition-opacity"
        >
          Biams<sup className="text-xs ml-0.5">®</sup>
        </a>

        <div className="hidden items-center gap-9 md:flex">
          {['Home', 'Features', 'How It Works', 'Philosophy'].map((item) => (
            <button
              key={item}
              onClick={() => handleNav(item)}
              className={`text-sm font-medium tracking-wider transition-all duration-300 hover:text-white relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[1.5px] after:bg-white/40 after:transition-all after:duration-300 hover:after:w-full ${
                item === 'Home' ? 'text-white' : 'text-gray-400'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-5">
          <button
            onClick={() => navigate('/register')}
            className="text-sm text-gray-400 hover:text-white font-medium tracking-wider transition-colors duration-300"
          >
            Register
          </button>
          <button
            onClick={() => navigate('/login')}
            className="liquid-glass rounded-full px-6 py-2.5 text-sm text-white font-medium tracking-wide transition-all duration-300 hover:scale-[1.04] hover:bg-white/[0.06] cursor-pointer flex items-center gap-1.5"
          >
            Sign In
            <ArrowUpRight className="w-3.5 h-3.5 text-white/70" />
          </button>
        </div>

        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 rounded-full hover:bg-white/10 transition-colors z-30 focus:outline-none"
          aria-label="Toggle Menu"
        >
          {isMobileMenuOpen ? (
            <X className="w-5 h-5 text-white" />
          ) : (
            <Menu className="w-5 h-5 text-white" />
          )}
        </button>
      </nav>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-[#0a1e2d]/95 backdrop-blur-xl md:hidden flex flex-col justify-between pt-28 pb-12 px-8">
          <div className="flex flex-col gap-7">
            {['Home', 'Features', 'How It Works', 'Philosophy'].map((item, i) => (
              <button
                key={item}
                onClick={() => handleNav(item)}
                className="text-left text-4xl tracking-tight text-white hover:text-white/70 transition-colors"
                style={{
                  fontFamily: "'Instrument Serif', serif",
                  animation: `fade-rise 0.4s ease-out ${i * 0.08}s both`,
                }}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 w-full">
            <button
              onClick={() => { setIsMobileMenuOpen(false); navigate('/register'); }}
              className="w-full rounded-full py-4 text-center text-base text-gray-300 font-medium border border-white/10 hover:border-white/20 hover:text-white transition-all"
            >
              Register
            </button>
            <button
              onClick={() => { setIsMobileMenuOpen(false); navigate('/login'); }}
              className="liquid-glass w-full rounded-full py-4 text-center text-base text-white font-medium transition-all duration-300 hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2"
            >
              Sign In
              <ArrowUpRight className="w-4 h-4 text-white/70" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
