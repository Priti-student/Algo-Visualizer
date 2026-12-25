import { LogIn, LogOut, Menu, Plus, RefreshCw, Search, User } from 'lucide-react';
import { ClayBadge, ClayButton } from '../ui';

export function TopBar({
  apiStatus,
  onRefresh,
  onOpenMenu,
  onNewWorkspace,
  onOpenAuth,
  onLogout,
  currentUser = null,
  searchQuery,
  onSearchChange,
  title = 'Dashboard Overview',
  subtitle = 'Interactive Algorithm Studio',
}) {
  const statusTone =
    apiStatus === 'online'
      ? 'emerald'
      : apiStatus === 'checking'
        ? 'amber'
        : 'rose';

  const statusLabel =
    apiStatus === 'online'
      ? 'API Online'
      : apiStatus === 'checking'
        ? 'Checking'
        : 'Preview Mode';

  return (
    <header className="clay-surface flex flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="clay-inset flex h-10 w-10 shrink-0 items-center justify-center rounded-clay-sm text-clay-text lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold tracking-tight text-clay-text sm:text-xl">
            {title}
          </h2>
          <p className="truncate text-[11px] text-clay-subtle sm:text-xs">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-end gap-3 min-w-[220px]">
        <div className="hidden md:flex clay-inset items-center gap-2 px-3.5 py-2 w-full max-w-xs">
          <Search className="h-3.5 w-3.5 text-clay-subtle shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search algorithms or projects..."
            className="w-full bg-transparent text-xs text-clay-text placeholder:text-clay-subtle focus:outline-none"
          />
        </div>

        <ClayBadge tone={statusTone} dot className="hidden sm:inline-flex shrink-0">
          {statusLabel}
        </ClayBadge>

        <ClayButton
          variant="ghost"
          size="sm"
          onClick={onRefresh}
          aria-label="Check API status"
          className="shrink-0 px-3"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </ClayButton>

        {currentUser ? (
          <div className="flex items-center gap-2 shrink-0">
            <ClayBadge tone="cyan" className="hidden sm:inline-flex">
              <User className="h-3 w-3" />
              {currentUser.fullName || currentUser.email}
            </ClayBadge>
            <ClayButton
              variant="ghost"
              size="sm"
              onClick={onLogout}
              aria-label="Sign out"
              className="px-3"
            >
              <LogOut className="h-3.5 w-3.5" />
            </ClayButton>
          </div>
        ) : (
          <ClayButton
            variant="ghost"
            size="sm"
            onClick={onOpenAuth}
            className="shrink-0"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign In</span>
          </ClayButton>
        )}

        <ClayButton
          variant="accent"
          size="sm"
          onClick={onNewWorkspace}
          className="shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Open Studio</span>
        </ClayButton>
      </div>
    </header>
  );
}
