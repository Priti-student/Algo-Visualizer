import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export function AppShell({
  children,
  activeSection,
  onSelectSection,
  apiStatus,
  onRefresh,
  onNewWorkspace,
  onOpenAuth,
  onLogout,
  currentUser,
  searchQuery,
  onSearchChange,
  title,
  subtitle,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full text-clay-text">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        apiStatus={apiStatus}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 sm:p-6 lg:pl-1">
        <TopBar
          apiStatus={apiStatus}
          onRefresh={onRefresh}
          onOpenMenu={() => setMobileOpen(true)}
          onNewWorkspace={onNewWorkspace}
          onOpenAuth={onOpenAuth}
          onLogout={onLogout}
          currentUser={currentUser}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          title={title}
          subtitle={subtitle}
        />
        <div className="flex-1">{children}</div>
      </main>
    </div>
  );
}
