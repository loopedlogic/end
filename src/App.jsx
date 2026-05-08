import { Toaster } from 'react-hot-toast';
import { Chatbot } from './components/chat/Chatbot';
import { SpeedChart } from './components/charts/SpeedChart';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NewsCategoryChart } from './components/charts/NewsCategoryChart';
import { AmbientBackground } from './components/layout/AmbientBackground';
import { Header } from './components/layout/Header';
import { StatusStrip } from './components/layout/StatusStrip';
import { IssMapPanel } from './components/iss/IssMapPanel';
import { IssStats } from './components/iss/IssStats';
import { MissionHero } from './components/mission/MissionHero';
import { NewsDashboard } from './components/news/NewsDashboard';
import { PeoplePanel } from './components/people/PeoplePanel';
import { useDashboardBootstrap } from './hooks/useDashboardBootstrap';

const DashboardShell = () => {
  useDashboardBootstrap();

  return (
    <div className="min-h-screen text-white">
      <AmbientBackground />
      <Header />
      <main className="mx-auto flex w-full max-w-[1500px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8" aria-label="ISS and news dashboard">
        <MissionHero />
        <StatusStrip />
        <section className="grid items-start gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          <IssMapPanel />
          <div className="grid gap-6 self-start">
            <IssStats />
            <PeoplePanel />
          </div>
        </section>

        <section className="grid items-start gap-6 lg:grid-cols-2" aria-label="Interactive visualizations">
          <SpeedChart />
          <NewsCategoryChart />
        </section>

        <NewsDashboard />
      </main>
      <Chatbot />
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <DashboardShell />
    </ErrorBoundary>
  );
}
