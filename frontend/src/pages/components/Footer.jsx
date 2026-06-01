import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full bg-surface-container-lowest border-t border-outline-variant">
      <div className="flex flex-col md:flex-row justify-between items-center px-6 md:px-12 py-10 space-y-6 md:space-y-0 max-w-screen-2xl mx-auto">
        <Link to="/" className="no-underline">
          <div className="font-[Oswald] text-2xl font-bold text-primary">
            STRONGER FITNESS
          </div>
        </Link>

        <div className="flex gap-8">
          <a href="#" className="font-[Inter] text-sm text-on-surface-variant hover:text-primary transition-colors uppercase no-underline">
            PRIVACY POLICY
          </a>
          <a href="#" className="font-[Inter] text-sm text-on-surface-variant hover:text-primary transition-colors uppercase no-underline">
            TERMS OF SERVICE
          </a>
          <a href="#" className="font-[Inter] text-sm text-on-surface-variant hover:text-primary transition-colors uppercase no-underline">
            FAQS
          </a>
        </div>

        <div className="font-[Inter] text-sm text-on-surface-variant uppercase opacity-70">
          © 2024 STRONGER FITNESS. THE GRIND NEVER STOPS.
        </div>
      </div>
    </footer>
  );
}
