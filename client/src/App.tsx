import { MetricBar } from './MetricBar';
import { JobCreator } from './jobCreator';
import { LiveEvent } from './LiveEventFeed';
import { JobsTable } from './JobsTable';
import './App.css';
import { LampContainer } from './components/ui/lamp';

const App = () => {
  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 font-sans pb-16">
     
     <div className="flex flex-col items-center justify-center text-center my-6">
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-sm uppercase tracking-wider mb-2">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
          Real-Time Cluster
        </span>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-linear-to-r from-slate-100 via-slate-200 to-slate-400 bg-clip-text text-transparent">
          Job Orchestrator
        </h2>
        
      </div>
     
      <div className="h-64 overflow-hidden relative border-b border-slate-800/80">
        <LampContainer className="min-h-0 h-full pt-16">
          <div className="text-center z-50">
            <h1 className="text-3xl md:text-5xl font-black tracking-tight bg-linear-to-br from-slate-100 to-slate-400 bg-clip-text text-transparent">
              Distributed Task Queue
            </h1>
            <p className="text-xs text-cyan-400/80 font-mono mt-2 tracking-wide uppercase">
              Redis 7 • BullMQ Engine • Express Workers • SSE Realtime
            </p>
          </div>
        </LampContainer>
      </div>

    
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        
        <MetricBar />

    
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <JobCreator />
          <LiveEvent />
        </div>
        <JobsTable />
      </main>
    </div>
  );
};

export default App;
