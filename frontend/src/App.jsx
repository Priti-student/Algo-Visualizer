import { useEffect, useState } from 'react';
import { AuthModal } from './components/auth';
import { DashboardOverview } from './components/dashboard';
import { AppShell } from './components/layout';
import { DataStructureLab } from './components/structures';
import { ClayBadge, ClayButton, ClayCard } from './components/ui';
import { AlgorithmWorkspace } from './components/workspace';
import { useHealth } from './hooks/useHealth';
import { authApi, getAuthToken, setAuthToken } from './services/api';

const HEADER_META = {
  dashboard: {
    title: 'Dashboard Overview',
    subtitle: 'Monitor visualizations, metrics, and recent projects',
  },
  workspace: {
    title: 'Algorithm Workspace',
    subtitle: 'Configure inputs, step through execution, and inspect generated code',
  },
  sorting: {
    title: 'Sorting Lab',
    subtitle: 'Bubble Sort, Quick Sort & Insertion Sort interactive traces',
  },
  searching: {
    title: 'Searching Lab',
    subtitle: 'Binary Search interval halving & pointer visualization',
  },
  projects: {
    title: 'Recent Projects',
    subtitle: 'Resume saved algorithm traces and benchmarks',
  },
  graphs: {
    title: 'Graphs & Trees',
    subtitle: 'BFS, DFS, Dijkstra & Heap modules coming in the next phase',
  },
  structures: {
    title: 'Data Structures Explorer',
    subtitle: 'Inspect arrays, lists, stacks, queues, trees, and graphs',
  },
};

export default function App() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAlgorithmId, setSelectedAlgorithmId] = useState('quick-sort');
  const [activeProject, setActiveProject] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { health, status, refresh } = useHealth(30000);

  useEffect(() => {
    if (!getAuthToken()) return;
    authApi
      .me()
      .then((user) => setCurrentUser(user))
      .catch(() => setAuthToken(''));
  }, []);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore offline logout
    }
    setAuthToken('');
    setCurrentUser(null);
  };

  const handleSelectSection = (sectionId) => {
    setActiveSection(sectionId);
    if (sectionId === 'sorting') {
      setActiveProject(null);
      setSelectedAlgorithmId('quick-sort');
    } else if (sectionId === 'searching') {
      setActiveProject(null);
      setSelectedAlgorithmId('binary-search');
    }
  };

  const handleOpenProject = (project) => {
    setActiveProject(project);
    setSelectedAlgorithmId(project.algorithmId);
    setActiveSection('workspace');
  };

  const handleLaunchAlgorithm = (algorithmId) => {
    setActiveProject(null);
    setSelectedAlgorithmId(algorithmId);
    setActiveSection('workspace');
  };

  const meta = HEADER_META[activeSection] || HEADER_META.dashboard;
  const showWorkspace =
    activeSection === 'workspace' ||
    activeSection === 'sorting' ||
    activeSection === 'searching';

  return (
    <AppShell
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
      apiStatus={status}
      onRefresh={refresh}
      onNewWorkspace={() => handleLaunchAlgorithm('quick-sort')}
      onOpenAuth={() => setAuthModalOpen(true)}
      onLogout={handleLogout}
      currentUser={currentUser}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      title={meta.title}
      subtitle={meta.subtitle}
    >
      {showWorkspace ? (
        <AlgorithmWorkspace
          key={activeProject ? activeProject.id : selectedAlgorithmId}
          initialAlgorithmId={selectedAlgorithmId}
          initialProject={activeProject}
        />
      ) : activeSection === 'structures' ? (
        <DataStructureLab />
      ) : activeSection === 'graphs' ? (
        <ClayCard elevated className="flex flex-col items-start gap-4 p-8">
          <ClayBadge tone="cyan" dot>
            Upcoming Module
          </ClayBadge>
          <h3 className="text-xl font-bold text-clay-text">
            Graphs &amp; Trees Visualizer
          </h3>
          <p className="max-w-xl text-sm leading-relaxed text-clay-muted">
            Interactive node-edge canvas for BFS, DFS, Dijkstra, and Binary
            Search Trees is prepared in the navigation shell and ready for the
            next implementation phase.
          </p>
          <ClayButton
            variant="accent"
            onClick={() => handleLaunchAlgorithm('quick-sort')}
          >
            Return to Algorithm Workspace
          </ClayButton>
        </ClayCard>
      ) : (
        <DashboardOverview
          searchQuery={searchQuery}
          onOpenProject={handleOpenProject}
          onOpenWorkspace={() => handleLaunchAlgorithm('quick-sort')}
          onLaunchAlgorithm={handleLaunchAlgorithm}
          health={health}
          status={status}
          projectsOnly={activeSection === 'projects'}
        />
      )}
      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(user) => setCurrentUser(user)}
      />
    </AppShell>
  );
}
