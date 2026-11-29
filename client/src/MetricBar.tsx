import {useEffect, useState } from "react"
import axios from "axios"
export const MetricBar = ()=>{

    const[metrics,setMetrics] = useState({
        waiting:0,active:0,completed:0,failed:0,delayed:0
    })
    useEffect(()=>{
        const fetchMetrics = async()=>{
            try{
                const res = await axios.get("http://localhost:8080/api/queue/metrics");
                setMetrics(res.data.count);
            }
            catch(error){
                console.error("Error fetching metrics:",error);
            }
        }
        fetchMetrics();
    },[metrics])
    return (
  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 my-6">
    {/* 1. Waiting Card */}
    <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-400">Waiting</span>
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse"></span>
      </div>
      <p className="text-3xl font-bold text-amber-400 mt-2">{metrics.waiting}</p>
    </div>

    {/* 2. Active Card */}
    <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-400">Active</span>
        <span className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse"></span>
      </div>
      <p className="text-3xl font-bold text-blue-400 mt-2">{metrics.active}</p>
    </div>

    {/* 3. Completed Card */}
    <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-400">Completed</span>
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
      </div>
      <p className="text-3xl font-bold text-emerald-400 mt-2">{metrics.completed}</p>
    </div>

    {/* 4. Failed Card */}
    <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-400">Failed (DLQ)</span>
        <span className="h-2.5 w-2.5 rounded-full bg-rose-500"></span>
      </div>
      <p className="text-3xl font-bold text-rose-400 mt-2">{metrics.failed}</p>
    </div>

    {/* 5. Delayed Card */}
    <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-400">Delayed</span>
        <span className="h-2.5 w-2.5 rounded-full bg-purple-500"></span>
      </div>
      <p className="text-3xl font-bold text-purple-400 mt-2">{metrics.delayed}</p>
    </div>
  </div>
);
}