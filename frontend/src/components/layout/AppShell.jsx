import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export function AppShell({
  children,
  activeSection,
  onSelectSection,
  apiStatus,
  onRefresh,
  title,
}) {
  return (
    <div className="flex min-h-screen w-full text-clay-text">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        apiStatus={apiStatus}
      />

      <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 sm:p-6 lg:pl-1">
        <TopBar
          apiStatus={apiStatus}
          onRefresh={onRefresh}
          title={title}
        />
        <div className="flex-1">{children}</div>
      </main>
    </div>
  );
}
