import { Compass, Home } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../utils/cn';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-dvh flex flex-col bg-[#FAF8F5] text-zinc-900">
      {/* Desktop / Tablet Top Navigation */}
      <header className="hidden sm:block sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-zinc-200/70">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500 text-white font-display font-bold text-sm shadow-sm">
              c
            </span>
            <span className="font-display font-bold text-xl tracking-tight text-zinc-900">
              coy
            </span>
          </div>

          <nav aria-label="Main navigation" className="flex items-center gap-1.5">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60'
                )
              }
            >
              <Home className="w-4 h-4" />
              Home
            </NavLink>
            <NavLink
              to="/discover"
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60'
                )
              }
            >
              <Compass className="w-4 h-4" />
              Discover
            </NavLink>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col pb-20 sm:pb-8">{children}</main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-zinc-200/80 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-2 h-16 max-w-md mx-auto">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors',
                isActive ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
              )
            }
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/discover"
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors',
                isActive ? 'text-rose-500' : 'text-zinc-400 hover:text-zinc-600'
              )
            }
          >
            <Compass className="w-5 h-5" />
            <span>Discover</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}

