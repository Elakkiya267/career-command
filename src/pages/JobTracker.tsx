import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  LayoutGrid,
  Table as TableIcon,
  Calendar as CalendarIcon,
  MapPin,
  DollarSign,
  Edit2,
  Trash2,
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { api, type Job, type Interview } from "../services/api.js";
import { useToast } from "../components/Toast.js";

const PIPELINE_STATUSES = [
  "Applied",
  "Resume Sent",
  "Assessment",
  "Interview Round 1",
  "Interview Round 2",
  "HR Round",
  "Offer",
  "Rejected",
  "Withdrawn"
] as const;

type PipelineStatus = typeof PIPELINE_STATUSES[number];

const SOURCES = ["LinkedIn", "Naukri", "Careers", "Referral", "Other"] as const;

export const JobTracker: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"kanban" | "table" | "calendar">("kanban");
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [sourceFilter, setSourceFilter] = useState<string>("");
  const [sortBy] = useState<"dateApplied" | "company" | "salary">("dateApplied");
  const [sortOrder] = useState<"asc" | "desc">("desc");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  // Form states
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [jobLink, setJobLink] = useState("");
  const [source, setSource] = useState<string>("LinkedIn");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");
  const [status, setStatus] = useState<PipelineStatus>("Applied");
  const [dateApplied, setDateApplied] = useState("");
  const [notes, setNotes] = useState("");
  const [interviews, setInterviews] = useState<Interview[]>([]);

  // Calendar states
  const [currentDate, setCurrentDate] = useState(new Date());

  const { showToast } = useToast();

  const loadJobs = async () => {
    try {
      setLoading(true);
      const data = await api.jobs.list();
      setJobs(data);
    } catch (err: any) {
      showToast("Failed to fetch jobs.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  // Set form fields for Editing
  const handleEditClick = (job: Job) => {
    setEditingJob(job);
    setCompany(job.company);
    setRole(job.role);
    setJobLink(job.jobLink || "");
    setSource(job.source);
    setLocation(job.location || "");
    setSalary(job.salary || "");
    setStatus(job.status as PipelineStatus);
    setDateApplied(new Date(job.dateApplied).toISOString().split("T")[0]);
    setNotes(job.notes || "");
    setInterviews(job.interviews || []);
    setIsModalOpen(true);
  };

  // Reset form fields for Creating
  const handleAddClick = () => {
    setEditingJob(null);
    setCompany("");
    setRole("");
    setJobLink("");
    setSource("LinkedIn");
    setLocation("");
    setSalary("");
    setStatus("Applied");
    setDateApplied(new Date().toISOString().split("T")[0]);
    setNotes("");
    setInterviews([]);
    setIsModalOpen(true);
  };

  // Handle Delete
  const handleDeleteJob = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this job application?")) {
      try {
        await api.jobs.delete(id);
        showToast("Job application deleted.", "success");
        loadJobs();
      } catch (err) {
        showToast("Failed to delete application.", "error");
      }
    }
  };

  // Handle Save
  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      showToast("Company name and job role are required.", "error");
      return;
    }

    const payload = {
      company,
      role,
      jobLink: jobLink || undefined,
      source,
      location: location || undefined,
      salary: salary || undefined,
      status,
      dateApplied: new Date(dateApplied).toISOString(),
      notes: notes || undefined,
      interviews
    };

    try {
      if (editingJob) {
        await api.jobs.update(editingJob.id, payload);
        showToast("Job application updated.", "success");
      } else {
        await api.jobs.create(payload);
        showToast("New job application tracked.", "success");
      }
      setIsModalOpen(false);
      loadJobs();
    } catch (err) {
      showToast("Failed to save application.", "error");
    }
  };

  // Quick pipeline move on Kanban cards
  const handleQuickStatusChange = async (jobId: string, newStatus: string) => {
    try {
      await api.jobs.update(jobId, { status: newStatus });
      showToast(`Moved to ${newStatus}`, "success");
      loadJobs();
    } catch (err) {
      showToast("Failed to update status.", "error");
    }
  };

  // Add interview round inside modal
  const addInterviewRound = () => {
    setInterviews([
      ...interviews,
      {
        title: `Interview Round ${interviews.length + 1}`,
        date: new Date().toISOString().slice(0, 16), // YYYY-MM-DDTHH:MM
        type: "Zoom",
        notes: ""
      }
    ]);
  };

  // Remove interview round in modal
  const removeInterviewRound = (idx: number) => {
    setInterviews(interviews.filter((_, i) => i !== idx));
  };

  // Update specific interview field in modal
  const updateInterviewField = (idx: number, field: keyof Interview, value: string) => {
    const updated = interviews.map((item, i) => {
      if (i === idx) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setInterviews(updated);
  };

  // Sorting & Filtering logic
  const filteredJobs = jobs
    .filter((j) => {
      const matchSearch =
        j.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        j.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (j.notes && j.notes.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchStatus = statusFilter ? j.status === statusFilter : true;
      const matchSource = sourceFilter ? j.source === sourceFilter : true;
      return matchSearch && matchStatus && matchSource;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === "dateApplied") {
        comparison = new Date(a.dateApplied).getTime() - new Date(b.dateApplied).getTime();
      } else if (sortBy === "company") {
        comparison = a.company.localeCompare(b.company);
      } else if (sortBy === "salary") {
        comparison = (a.salary || "").localeCompare(b.salary || "");
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

  // Calendar Math
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const calendarCells = [];

  // Blank spaces for calendar start offset
  for (let i = 0; i < firstDay; i++) {
    calendarCells.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarCells.push(i);
  }

  // Next / Prev Month actions
  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };
  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Find interviews mapping to a calendar date cell
  const getInterviewsForDate = (dayNum: number) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const cellDateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
    
    const matched: { job: Job; interview: Interview }[] = [];
    jobs.forEach((job) => {
      job.interviews?.forEach((iv) => {
        const ivDateStr = new Date(iv.date).toISOString().split("T")[0];
        if (ivDateStr === cellDateStr) {
          matched.push({ job, interview: iv });
        }
      });
    });
    return matched;
  };

  return (
    <div className="space-y-6">
      {/* Title & Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 md:text-2xl">
            Job Tracker
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            Monitor application status, schedule interviews, and organize review notes.
          </p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-500/10 cursor-pointer"
        >
          <Plus size={16} /> Track New Job
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center shadow-sm">
        {/* Search & Inputs */}
        <div className="flex flex-1 flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search company, role..."
              className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-xs focus:outline-none focus:border-violet-500 dark:text-slate-200"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-xs text-slate-600 dark:text-slate-300 focus:outline-none"
            >
              <option value="">All Statuses</option>
              {PIPELINE_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-xs text-slate-600 dark:text-slate-300 focus:outline-none"
            >
              <option value="">All Sources</option>
              {SOURCES.map((src) => (
                <option key={src} value={src}>
                  {src}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* View Switchers */}
        <div className="flex items-center gap-4">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                viewMode === "kanban"
                  ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-slate-100"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
              }`}
            >
              <LayoutGrid size={14} /> Kanban
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                viewMode === "table"
                  ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-slate-100"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
              }`}
            >
              <TableIcon size={14} /> Table
            </button>
            <button
              onClick={() => setViewMode("calendar")}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                viewMode === "calendar"
                  ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-slate-100"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
              }`}
            >
              <CalendarIcon size={14} /> Calendar
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-violet-600" />
        </div>
      ) : (
        <>
          {/* KANBAN BOARD VIEW */}
          {viewMode === "kanban" && (
            <div className="flex overflow-x-auto gap-4 pb-4 select-none items-start">
              {PIPELINE_STATUSES.map((statusName) => {
                const columnJobs = filteredJobs.filter((j) => j.status === statusName);
                return (
                  <div
                    key={statusName}
                    className="w-72 shrink-0 bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col max-h-[70vh]"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200/50 dark:border-slate-800/50">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {statusName}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                        {columnJobs.length}
                      </span>
                    </div>

                    {/* Cards */}
                    <div className="overflow-y-auto space-y-3 flex-1">
                      {columnJobs.length > 0 ? (
                        columnJobs.map((job) => (
                          <div
                            key={job.id}
                            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col gap-2 group relative"
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="text-xs font-extrabold text-slate-900 dark:text-slate-50 leading-snug">
                                  {job.company}
                                </h4>
                                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                                  {job.role}
                                </p>
                              </div>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => handleEditClick(job)}
                                  className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                >
                                  <Edit2 size={12} />
                                </button>
                                <button
                                  onClick={() => handleDeleteJob(job.id)}
                                  className="p-1 rounded text-slate-400 hover:text-rose-600"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>

                            {/* Details row (salary, location, source) */}
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {job.location && (
                                <span className="flex items-center gap-0.5 text-[9px] text-slate-500 font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/20">
                                  <MapPin size={10} /> {job.location}
                                </span>
                              )}
                              {job.salary && (
                                <span className="flex items-center gap-0.5 text-[9px] text-slate-500 font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/20">
                                  <DollarSign size={10} /> {job.salary}
                                </span>
                              )}
                              <span className="text-[9px] text-slate-500 dark:text-slate-400 font-semibold px-2 py-0.5 rounded-full bg-slate-200/40 dark:bg-slate-800 border border-slate-200/20">
                                {job.source}
                              </span>
                            </div>

                            {/* Interview rounds alert */}
                            {job.interviews && job.interviews.length > 0 && (
                              <div className="mt-1.5 p-2 bg-amber-500/5 border border-amber-500/10 rounded-lg flex items-center gap-1.5 text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                                <CalendarDays size={12} />
                                <span>
                                  {job.interviews.length} round
                                  {job.interviews.length > 1 ? "s" : ""} scheduled
                                </span>
                              </div>
                            )}

                            {/* Quick status dropdown */}
                            <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                              <span className="text-[10px] text-slate-400 font-medium">
                                Move to:
                              </span>
                              <select
                                value={job.status}
                                onChange={(e) => handleQuickStatusChange(job.id, e.target.value)}
                                className="text-[10px] bg-transparent border-0 font-semibold text-violet-600 dark:text-violet-400 focus:ring-0 focus:outline-none cursor-pointer p-0 select-none"
                              >
                                {PIPELINE_STATUSES.map((st) => (
                                  <option key={st} value={st} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="py-6 text-center text-[10px] text-slate-400 font-medium">
                          No jobs here
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TABLE VIEW */}
          {viewMode === "table" && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-400 bg-slate-50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
                      <th className="p-4 font-semibold">Company</th>
                      <th className="p-4 font-semibold">Role</th>
                      <th className="p-4 font-semibold">Source</th>
                      <th className="p-4 font-semibold">Location</th>
                      <th className="p-4 font-semibold">Salary</th>
                      <th className="p-4 font-semibold">Status</th>
                      <th className="p-4 font-semibold">Applied Date</th>
                      <th className="p-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredJobs.length > 0 ? (
                      filteredJobs.map((job) => (
                        <tr
                          key={job.id}
                          className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors"
                        >
                          <td className="p-4 font-bold text-slate-900 dark:text-slate-200">
                            {job.company}
                          </td>
                          <td className="p-4 text-slate-600 dark:text-slate-300">{job.role}</td>
                          <td className="p-4 text-slate-500">{job.source}</td>
                          <td className="p-4 text-slate-500">{job.location || "—"}</td>
                          <td className="p-4 text-slate-500 font-mono">{job.salary || "—"}</td>
                          <td className="p-4">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                              {job.status}
                            </span>
                          </td>
                          <td className="p-4 text-slate-500">
                            {new Date(job.dateApplied).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric"
                            })}
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleEditClick(job)}
                                className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                onClick={() => handleDeleteJob(job.id)}
                                className="p-1 rounded text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} className="p-6 text-center text-slate-400 font-medium">
                          No matching applications found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CALENDAR VIEW */}
          {viewMode === "calendar" && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {currentDate.toLocaleString("default", { month: "long", year: "numeric" })}
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={prevMonth}
                    className="p-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-500"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={nextMonth}
                    className="p-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-500"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Day names */}
              <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2 mb-2">
                <div>Sun</div>
                <div>Mon</div>
                <div>Tue</div>
                <div>Wed</div>
                <div>Thu</div>
                <div>Fri</div>
                <div>Sat</div>
              </div>

              {/* Grid cells */}
              <div className="grid grid-cols-7 gap-1">
                {calendarCells.map((day, idx) => {
                  if (day === null) {
                    return <div key={idx} className="h-28 bg-slate-50/20 dark:bg-transparent rounded-lg" />;
                  }

                  const dayInterviews = getInterviewsForDate(day);

                  return (
                    <div
                      key={idx}
                      className="h-28 border border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/20 dark:hover:bg-slate-800/10 rounded-xl p-2 flex flex-col gap-1 overflow-y-auto"
                    >
                      <span className="text-[10px] font-bold text-slate-400">{day}</span>
                      <div className="space-y-1 flex-1 overflow-y-auto">
                        {dayInterviews.map(({ job, interview }, i) => (
                          <div
                            key={i}
                            onClick={() => handleEditClick(job)}
                            className="p-1 bg-amber-500/10 border border-amber-500/20 rounded text-[9px] text-amber-700 dark:text-amber-400 font-semibold cursor-pointer truncate"
                            title={`${job.company} - ${interview.title}`}
                          >
                            <span className="font-bold">{job.company}</span>: {interview.title}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* CREATE & EDIT APPLICATION MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                {editingJob ? `Edit Job Application: ${editingJob.company}` : "Track New Job Application"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
              >
                <ChevronLeft size={20} className="rotate-180" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveJob} className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Company Name */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600 dark:text-slate-300">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Stripe, Linear"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                  />
                </div>

                {/* Role Title */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600 dark:text-slate-300">Role / Job Title *</label>
                  <input
                    type="text"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                  />
                </div>

                {/* Job Link */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600 dark:text-slate-300">Job Link</label>
                  <input
                    type="url"
                    value={jobLink}
                    onChange={(e) => setJobLink(e.target.value)}
                    placeholder="https://company.com/careers/..."
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                  />
                </div>

                {/* Source Selection */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600 dark:text-slate-300">Application Source</label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                  >
                    {SOURCES.map((src) => (
                      <option key={src} value={src}>
                        {src}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Location */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600 dark:text-slate-300">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. San Francisco (Hybrid)"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                  />
                </div>

                {/* Salary Package */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600 dark:text-slate-300">Salary package / range</label>
                  <input
                    type="text"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="e.g. $140,000 - $160,000"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                  />
                </div>

                {/* Status Selection */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600 dark:text-slate-300">Pipeline Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PipelineStatus)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                  >
                    {PIPELINE_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Applied Date */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600 dark:text-slate-300">Date Applied</label>
                  <input
                    type="date"
                    required
                    value={dateApplied}
                    onChange={(e) => setDateApplied(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-600 dark:text-slate-300">Review Notes / Additional info</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Notes about team structure, take-home exercises, interview focus points..."
                  rows={3}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                />
              </div>

              {/* Interview Rounds Scheduler */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Interview Rounds Schedule
                  </h4>
                  <button
                    type="button"
                    onClick={addInterviewRound}
                    className="flex items-center gap-1 text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:text-violet-800"
                  >
                    <Plus size={14} /> Add Round
                  </button>
                </div>

                <div className="space-y-3">
                  {interviews.map((iv, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800/60 rounded-xl flex flex-col gap-3 relative"
                    >
                      <button
                        type="button"
                        onClick={() => removeInterviewRound(idx)}
                        className="absolute right-2 top-2 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 size={12} />
                      </button>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {/* Round Title */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-medium text-slate-500">Round Title</label>
                          <input
                            type="text"
                            required
                            value={iv.title}
                            onChange={(e) => updateInterviewField(idx, "title", e.target.value)}
                            placeholder="e.g. System Design"
                            className="w-full p-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg focus:outline-none focus:border-violet-500 dark:text-slate-200"
                          />
                        </div>

                        {/* Round Date */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-medium text-slate-500">Date & Time</label>
                          <input
                            type="datetime-local"
                            required
                            value={iv.date ? iv.date.slice(0, 16) : ""}
                            onChange={(e) => updateInterviewField(idx, "date", e.target.value)}
                            className="w-full p-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg focus:outline-none focus:border-violet-500 dark:text-slate-200"
                          />
                        </div>

                        {/* Round Type */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-medium text-slate-500">Call Type</label>
                          <select
                            value={iv.type}
                            onChange={(e) => updateInterviewField(idx, "type", e.target.value)}
                            className="w-full p-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg focus:outline-none focus:border-violet-500 dark:text-slate-200"
                          >
                            <option value="Zoom">Zoom</option>
                            <option value="Google Meet">Google Meet</option>
                            <option value="Onsite">Onsite</option>
                            <option value="Phone">Phone</option>
                            <option value="Webex">Webex</option>
                          </select>
                        </div>
                      </div>

                      {/* Round Notes */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium text-slate-500">Round Notes</label>
                        <input
                          type="text"
                          value={iv.notes || ""}
                          onChange={(e) => updateInterviewField(idx, "notes", e.target.value)}
                          placeholder="Preparation details, meeting passwords, coordinator contact..."
                          className="w-full p-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg focus:outline-none focus:border-violet-500 dark:text-slate-200"
                        />
                      </div>
                    </div>
                  ))}

                  {interviews.length === 0 && (
                    <div className="text-center p-4 bg-slate-50 dark:bg-slate-800/10 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 font-medium">
                      No interviews scheduled. Click 'Add Round' to schedule one.
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl font-semibold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-semibold shadow-md shadow-violet-500/10 cursor-pointer"
                >
                  {editingJob ? "Save Changes" : "Start Tracking"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
