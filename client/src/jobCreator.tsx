import { useState } from "react";
import axios from "axios";

// Default payload templates for easy testing
const DEFAULT_PAYLOADS: Record<string, string> = {
  email: JSON.stringify({ email: "user@example.com", send: "Hello from Queue!" }, null, 2),
  report: JSON.stringify({ reportName: "Monthly Sales Report" }, null, 2),
  "process-payment": JSON.stringify({ orderId: "ORD_" + Math.floor(Math.random() * 1000), amount: 499, customerEmail: "buyer@example.com" }, null, 2),
  "failure-test": JSON.stringify({}, null, 2),
};

export const JobCreator = () => {
  const [type, setType] = useState("email");
  const [data, setData] = useState(DEFAULT_PAYLOADS["email"]);
  const [delay, setDelay] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  // When dropdown changes, auto-fill the textarea with the right template
  const handleTypeChange = (newType: string) => {
    setType(newType);
    setData(DEFAULT_PAYLOADS[newType] || "{}");
  };

  // Submit single job
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      // 1. Validate JSON
      const parsedData = JSON.parse(data);

      // 2. Submit to backend
      const res = await axios.post("http://localhost:8080/api/queue/createjobs", {
        type,
        data: parsedData,
        delay: Number(delay) > 0 ? Number(delay) : undefined,
      });

      setMessage({ text: `Job #${res.data.jobId} created successfully!`, isError: false });
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || "Failed to create job";
      setMessage({ text: errorMsg, isError: true });
    } finally {
      setLoading(false);
    }
  };

  // Quick action: Stress test by sending 5 concurrent jobs
  const handleBatchSubmit = async () => {
    setLoading(true);
    try {
      const parsedData = JSON.parse(data);
      const promises = Array.from({ length: 5 }).map(() =>
        axios.post("http://localhost:8080/api/queue/createjobs", { type, data: parsedData })
      );
      await Promise.all(promises);
      setMessage({ text: "5 jobs dispatched concurrently!", isError: false });
    } catch (err: any) {
      setMessage({ text: "Failed to dispatch batch", isError: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-sm text-slate-100 max-w-xl mx-auto my-6">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <span></span> Dispatch Job Studio
      </h2>

      {message && (
        <div className={`p-3 rounded-lg mb-4 text-sm ${message.isError ? "bg-rose-500/20 text-rose-300 border border-rose-500/30" : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Job Type</label>
          <select
            value={type}
            onChange={(e) => handleTypeChange(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          >
            <option value="email">Email Task</option>
            <option value="report">Generate Report</option>
            <option value="process-payment">Process Payment (Idempotent)</option>
            <option value="failure-test">Failure Test (Retries & DLQ)</option>
          </select>
        </div>

        {/* Payload JSON Textarea */}
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Payload (JSON)</label>
          <textarea
            rows={4}
            value={data}
            onChange={(e) => setData(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 font-mono text-xs focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Delay Input */}
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Delay (milliseconds)</label>
          <input
            type="number"
            min="0"
            step="1000"
            placeholder="0 (Immediate)"
            value={delay}
            onChange={(e) => setDelay(Number(e.target.value))}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-medium py-2 px-4 rounded-lg text-sm transition"
          >
            {loading ? "Dispatching..." : "Dispatch Job"}
          </button>

          <button
            type="button"
            onClick={handleBatchSubmit}
            disabled={loading}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2 px-4 rounded-lg text-sm border border-slate-700 transition"
          >
            Dispatch 5x
          </button>
        </div>
      </form>
    </div>
  );
};