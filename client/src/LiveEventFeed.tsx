
import { useEffect, useState } from "react"

export const LiveEvent = ()=>{
    const[events,setEvents] = useState<any[]>([]);
    const[isConnected,setIsConnected] = useState<boolean>(false);
    useEffect(()=>{
        const evtSource = new EventSource("http://localhost:8080/api/queue/events");
        evtSource.onopen=()=>setIsConnected(true);
        evtSource.onerror=()=>setIsConnected(false); 
        evtSource.onmessage=(e)=>{
            const parsedEvent = JSON.parse(e.data);
            setEvents((prev) => [
                { ...parsedEvent, timestamp: new Date().toLocaleTimeString(), id: Math.random() },
                ...prev.slice(0, 25),
            ]);
        };
        return ()=>{
            evtSource.close();
        };
    },[])
    const getBadgeColor = (type?: string) => {
        switch (type) {
        case "active":
            return "bg-blue-500/20 text-blue-400 border-blue-500/30";
        case "progress":
            return "bg-cyan-500/20 text-cyan-400 border-cyan-500/30";
        case "completed":
            return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
        case "failed":
            return "bg-rose-500/20 text-rose-400 border-rose-500/30";
        case "waiting":
        case "delayed":
            return "bg-amber-500/20 text-amber-400 border-amber-500/30";
        default:
            return "bg-slate-700 text-slate-300 border-slate-600";
        }
    }
   return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm my-6 text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <h2 className="font-bold text-lg">Live Tracking</h2>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
              isConnected
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isConnected ? "bg-emerald-400 animate-pulse" : "bg-rose-400"
              }`}
            />
            {isConnected ? "Connected (SSE)" : "Disconnected"}
          </span>
        </div>
        {events.length > 0 && (
          <button
            onClick={() => setEvents([])}
            className="text-xs text-slate-400 hover:text-slate-200 transition"
          >
            Clear Log
          </button>
        )}
      </div>
      {/* Terminal / Log Body */}
      <div className="mt-4 bg-slate-950 border border-slate-800/80 rounded-lg p-3 font-mono text-xs max-h-72 overflow-y-auto space-y-2">
        {events.length === 0 ? (
          <p className="text-slate-500 italic py-2 text-center">
            Waiting for queue events... Dispatch a job to see live logs!
          </p>
        ) : (
          events.map((evt) => (
            <div
              key={evt.id}
              className="flex items-center gap-3 py-1 px-2 rounded hover:bg-slate-900/50 border-b border-slate-900/40 last:border-0"
            >
              <span className="text-slate-500 shrink-0">{evt.timestamp}</span>
              {evt.type && (
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border shrink-0 ${getBadgeColor(
                    evt.type
                  )}`}
                >
                  {evt.type}
                </span>
              )}
              {evt.jobId && (
                <span className="text-slate-300 font-semibold shrink-0">
                  Job #{evt.jobId}
                </span>
              )}
              {evt.progress !== undefined && (
                <span className="text-cyan-400 font-medium">
                  {evt.progress}%
                </span>
              )}
              {evt.failedReason && (
                <span className="text-rose-400 truncate max-w-xs">
                  {evt.failedReason}
                </span>
              )}
              {evt.message && (
                <span className="text-slate-400 truncate">{evt.message}</span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}