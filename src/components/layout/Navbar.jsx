import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 transition-colors duration-300">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-lg font-serif font-bold text-brand tracking-tight">
            Staci Nails
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/owner"
            className="text-xs text-neutral-400 dark:text-neutral-500 hover:text-brand transition-colors"
          >
            Owner
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}