import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const navLinks = [
    { label: 'HOME', path: '/' },
    { label: 'ABOUT', path: '/about' },
    { label: 'PROGRAMS', path: '/#programs' },
    { label: 'PRICING', path: '/select-service' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-300 border-b border-white/10
        ${scrolled ? 'bg-black/90 shadow-2xl backdrop-blur-md' : 'bg-transparent backdrop-blur-md'}`}
    >
      <div className="flex justify-between items-center px-6 md:px-12 py-4 max-w-screen-2xl mx-auto">
        {/* Logo */}
        <Link to="/" className="flex items-center no-underline">
          <span className="font-[Oswald] text-2xl font-bold text-on-surface tracking-tighter">
            STRONGER <span className="text-primary-container">FITNESS</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.path}
              className={`font-[Inter] text-xs font-bold uppercase tracking-widest no-underline transition-colors
                ${isActive(link.path) ? 'text-primary border-b-2 border-primary pb-1' : 'text-on-surface hover:text-primary'}`}
            >
              {link.label}
            </Link>
          ))}

          {token && user && (
            <Link
              to="/dashboard"
              className={`font-[Inter] text-xs font-bold uppercase tracking-widest no-underline transition-colors
                ${isActive('/dashboard') ? 'text-primary border-b-2 border-primary pb-1' : 'text-on-surface hover:text-primary'}`}
            >
              DASHBOARD
            </Link>
          )}
        </div>

        {/* CTA Button */}
        <div className="hidden md:flex items-center gap-4">
          {token ? (
            <button
              onClick={handleLogout}
              className="bg-surface-container-high text-on-surface font-[Inter] text-xs font-bold uppercase px-6 py-3
                hover:bg-primary-container hover:text-on-primary-container transition-all active:scale-95 cursor-pointer border-none"
            >
              LOGOUT
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="text-on-surface font-[Inter] text-xs font-bold uppercase tracking-widest no-underline hover:text-primary transition-colors"
              >
                LOGIN
              </Link>
              <Link
                to="/register"
                className="bg-primary-container text-on-primary-container font-[Inter] text-xs font-bold uppercase px-6 py-3
                  hover:opacity-80 transition-opacity active:scale-95 no-underline inline-block"
              >
                JOIN NOW
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden text-on-surface bg-transparent border-none cursor-pointer"
        >
          <span className="material-symbols-outlined text-3xl">
            {mobileOpen ? 'close' : 'menu'}
          </span>
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-black/95 backdrop-blur-xl border-t border-white/10 animate-fade-in">
          <div className="flex flex-col px-6 py-6 gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                onClick={() => setMobileOpen(false)}
                to={link.path}
                className={`font-[Inter] text-sm font-bold uppercase tracking-widest no-underline py-2 transition-colors
                  ${isActive(link.path) ? 'text-primary-container' : 'text-on-surface hover:text-primary'}`}
              >
                {link.label}
              </Link>
            ))}

            {token && user && (
              <Link
                onClick={() => setMobileOpen(false)}
                to="/dashboard"
                className="font-[Inter] text-sm font-bold uppercase tracking-widest no-underline py-2 text-on-surface hover:text-primary transition-colors"
              >
                DASHBOARD
              </Link>
            )}

            <div className="border-t border-white/10 pt-4 mt-2">
              {token ? (
                <button
                  onClick={handleLogout}
                  className="w-full bg-primary-container text-on-primary-container font-[Inter] text-sm font-bold uppercase py-3
                    hover:opacity-80 transition-opacity cursor-pointer border-none"
                >
                  LOGOUT
                </button>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link
                    to="/login"
                    className="text-center text-on-surface font-[Inter] text-sm font-bold uppercase tracking-widest no-underline py-2 hover:text-primary transition-colors"
                  >
                    LOGIN
                  </Link>
                  <Link
                    to="/register"
                    className="text-center bg-primary-container text-on-primary-container font-[Inter] text-sm font-bold uppercase py-3
                      no-underline hover:opacity-80 transition-opacity block"
                  >
                    JOIN NOW
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
