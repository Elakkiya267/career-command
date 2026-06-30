import React, { useEffect, useState } from "react";
import {
  Briefcase,
  Calendar,
  Award,
  XCircle,
  TrendingUp,
  Clock,
  ArrowUpRight
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { api, type JobStats } from "../services/api.js";
import { useToast } from "../components/Toast.js";

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<JobStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await api.jobs.getStats();
        setStats(data);
      } catch (err: any) {
        console.error(err);
        showToast("Failed to load dashboard statistics.", "error");
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, [showToast]);

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-800" />
          ))}
        </div>
        {/* Charts & Table Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-slate-200 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-800" />
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-800" />
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Applications",
      value: stats?.totalApplications || 0,
      icon: Briefcase,
      color: "text-blue-600 bg-blue-50 dark:bg-blue-950/30 dark:text-blue-400"
    },
    {
      label: "Interviews scheduled",
      value: stats?.interviewsScheduled || 0,
      icon: Calendar,
      color: "text-amber-600 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400"
    },
    {
      label: "Offers Received",
      value: stats?.offersReceived || 0,
      icon: Award,
      color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400"
    },
    {
      label: "Rejections",
      value: stats?.rejections || 0,
      icon: XCircle,
      color: "text-rose-600 bg-rose-50 dark:bg-rose-950/30 dark:text-rose-400"
    },
    {
      label: "Response Rate",
      value: `${stats?.responseRate || 0}%`,
      icon: TrendingUp,
      color: "text-violet-600 bg-violet-50 dark:bg-violet-950/30 dark:text-violet-400"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 md:text-2xl">
          Welcome back to Command Centre
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Here is a detailed diagnostic view of your active job application processes.
        </p>
      </div>

      {/* Metrics Card Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {card.label}
                </span>
                <div className={`p-2 rounded-xl ${card.color}`}>
                  <Icon size={16} />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50">
                  {card.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Schedules Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Weekly Application Activity
            </h3>
            <p className="text-xs text-slate-500">Number of jobs tracked over the last 7 days</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.weeklyActivity || []}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="day"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "12px"
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorCount)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming interviews panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Upcoming Interviews
              </h3>
              <p className="text-xs text-slate-500">Your schedule for the next week</p>
            </div>
            <span className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/20 text-amber-600">
              <Clock size={16} />
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3">
            {stats?.upcomingInterviews && stats.upcomingInterviews.length > 0 ? (
              stats.upcomingInterviews.map((iv) => (
                <div
                  key={iv.id}
                  className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/50 flex flex-col gap-1 hover:border-slate-200 dark:hover:border-slate-700/50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {iv.company}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/30 text-violet-700 dark:text-violet-400 font-medium border border-violet-200/20">
                      {iv.type}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {iv.role} • <span className="font-medium text-slate-600 dark:text-slate-300">{iv.title}</span>
                  </span>
                  <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400 mt-1 flex items-center gap-1">
                    {new Date(iv.date).toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </span>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-6">
                <Calendar size={32} className="text-slate-300 dark:text-slate-700 mb-2" />
                <p className="text-xs font-medium">No upcoming interviews scheduled</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Use the Tracker page to log round dates.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activities Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-4">
          Recent Pipeline Activities
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2">
                <th className="pb-3 font-semibold">Company</th>
                <th className="pb-3 font-semibold">Role</th>
                <th className="pb-3 font-semibold">Pipeline Status</th>
                <th className="pb-3 font-semibold">Applied Date</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentActivities && stats.recentActivities.length > 0 ? (
                stats.recentActivities.map((act) => (
                  <tr
                    key={act.id}
                    className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors"
                  >
                    <td className="py-3.5 font-bold text-slate-900 dark:text-slate-200">
                      {act.company}
                    </td>
                    <td className="py-3.5 text-slate-600 dark:text-slate-300">{act.role}</td>
                    <td className="py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide ${
                          act.status === "Offer"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-500/10"
                            : act.status === "Rejected"
                            ? "bg-rose-100 text-rose-800 dark:bg-rose-950/20 dark:text-rose-400 border border-rose-500/10"
                            : act.status.includes("Interview")
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-500/10"
                            : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-700/10"
                        }`}
                      >
                        {act.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-500">
                      {new Date(act.dateApplied).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric"
                      })}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1 text-violet-600 hover:text-violet-800 dark:text-violet-400 font-semibold cursor-pointer">
                        View <ArrowUpRight size={14} />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-400 font-medium">
                    No recent applications. Go to Job Tracker to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
