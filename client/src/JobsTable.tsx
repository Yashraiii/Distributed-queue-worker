import { useEffect, useState } from "react";
import axios from "axios";

interface JobItem {
  id: string;
  name: string;
  data: any;
  progess?: number;
  attemptsMade: number;
  failedReason?: string;
  timestamp: number;
  finishedOn?: number;
}

const STATUS_TABS = ["completed", "failed", "active", "waiting", "delayed"] as const;
type StatusType = typeof STATUS_TABS[number];

export const JobsTable = () => {
  const [status, setStatus] = useState<StatusType>("completed");
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  
  const fetchJobs = async (targetStatus: StatusType) => {
    setLoading(true);
    try {
      // Backend expects status in query params or body depending on your router
      const res = await axios.post(`http://localhost:8080/api/queue/jobs?status=${targetStatus}`);
      setJobs(res.data.jobs || []);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs(status);
  }, [status]);

  // Handle manual retry of a failed job
  const handleRetry = async (jobId: string) => {
    setRetryingId(jobId);
    try {
      await axios.post(`http://localhost:8080/api/queue/jobs/${jobId}/retry`);
      // Refresh list to show it moved out of failed state
      await fetchJobs(status);
    } catch (err: any) {
      alert(`Failed to retry job #${jobId}: ` + (err.response?.data?.error || err.message));
    } finally {
      setRetryingId(null);
    }
  };

  // Status badge styling helper
  const getBadgeStyle = (currentStatus: StatusType) => {
    switch (currentStatus) {
      case "completed":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "failed":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      case "active":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "waiting":
      case "delayed":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      default:
        return "bg-slate-700 text-slate-300";
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm my-6 text-slate-100">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <span></span> Job History & Dead Letter Queue
          </h2>
          <p className="text-xs text-slate-400">Inspect state, payloads, and replay failed tasks</p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setStatus(tab)}
              className={`px-3 py-1.5 rounded-md capitalize font-medium transition ${
                status === tab
                  ? "bg-slate-800 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Table Container */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-950/60 text-slate-400 uppercase text-[11px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Payload</th>
              <th className="py-3 px-4">Attempts</th>
              <th className="py-3 px-4">Progress / Reason</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500 italic">
                  Loading jobs...
                </td>
              </tr>
            ) : jobs.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500 italic">
                  No {status} jobs found.
                </td>
              </tr>
            ) : (
              jobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-800/30 transition">
                  {/* Job ID */}
                  <td className="py-3 px-4 font-bold text-slate-200">#{job.id}</td>

                  {/* Job Type Badge */}
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${getBadgeStyle(
                        status
                      )}`}
                    >
                      {job.name}
                    </span>
                  </td>

                  {/* Payload */}
                  <td className="py-3 px-4 text-slate-400 max-w-xs truncate font-mono">
                    {JSON.stringify(job.data)}
                  </td>

                  {/* Attempts */}
                  <td className="py-3 px-4 text-slate-300">
                    <span className={job.attemptsMade > 1 ? "text-amber-400 font-bold" : ""}>
                      {job.attemptsMade}
                    </span>
                    /3
                  </td>

                  {/* Progress / Failure Reason */}
                  <td className="py-3 px-4 max-w-xs truncate">
                    {status === "failed" ? (
                      <span className="text-rose-400 font-sans text-xs">
                        {job.failedReason || "Unknown failure"}
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                            style={{ width: `${job.progess || (status === "completed" ? 100 : 0)}%` }}
                          />
                        </div>
                        <span className="text-slate-400 text-[10px]">
                          {job.progess || (status === "completed" ? 100 : 0)}%
                        </span>
                      </div>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right">
                    {status === "failed" ? (
                      <button
                        onClick={() => handleRetry(job.id)}
                        disabled={retryingId === job.id}
                        className="bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 px-3 py-1 rounded text-xs transition font-sans disabled:opacity-50"
                      >
                        {retryingId === job.id ? "Retrying..." : "🔄 Retry"}
                      </button>
                    ) : (
                      <span className="text-slate-600 text-[11px] font-sans">Synced</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};