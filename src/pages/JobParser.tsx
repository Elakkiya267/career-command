import React, { useState } from "react";
import {
  FileCode,
  Sparkles,
  MapPin,
  DollarSign,
  Calendar,
  Briefcase,
  Clock,
  CheckCircle,
  FolderPlus
} from "lucide-react";
import { api, type JobDescriptionParse } from "../services/api.js";
import { useToast } from "../components/Toast.js";

interface JobParserProps {
  setActiveTab: (tab: "tracker" | "dashboard" | "resume") => void;
}

export const JobParser: React.FC<JobParserProps> = ({ setActiveTab }) => {
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [parsed, setParsed] = useState<JobDescriptionParse | null>(null);
  
  const { showToast } = useToast();

  const handleParse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jdText.trim()) {
      showToast("Job Description text is required.", "error");
      return;
    }

    try {
      setLoading(true);
      setParsed(null);
      
      const response = await api.ai.parseJd(jdText);
      setParsed(response);
      showToast("Job description parsed successfully!", "success");
    } catch (err) {
      showToast("Failed to parse job description.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToTracker = async () => {
    if (!parsed) return;
    try {
      setLoading(true);
      await api.jobs.create({
        company: parsed.company || "Unknown Company",
        role: parsed.role || "Unknown Role",
        source: "Careers",
        location: parsed.location || "Remote",
        salary: parsed.salary || "Not specified",
        status: "Applied",
        dateApplied: new Date().toISOString(),
        notes: `Parsed automatically from Job Description.\nExperience required: ${parsed.experience || "N/A"}.\nSkills: ${parsed.skills?.join(", ")}.`
      });
      showToast("Job saved to your tracker board!", "success");
      // Redirect to Tracker
      setActiveTab("tracker");
    } catch (err) {
      showToast("Failed to save job application.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Parameter Settings */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <FileCode size={18} className="text-violet-600" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              JD AI Parser
            </h3>
          </div>

          <form onSubmit={handleParse} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-300">
                Paste raw Job Description text
              </label>
              <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste the full job description details (including role requirements, benefits, and salary details)..."
                rows={12}
                required
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white font-bold rounded-xl shadow-md shadow-violet-500/10 cursor-pointer flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-t-2 border-white" />
                  Parsing JD...
                </>
              ) : (
                <>
                  <Sparkles size={16} /> Parse Job description
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Guide Content Display */}
      <div className="lg:col-span-2 space-y-6">
        {loading ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm h-full flex flex-col justify-center items-center text-center py-20 space-y-4 animate-pulse">
            <div className="w-14 h-14 bg-slate-200 dark:bg-slate-800 rounded-full" />
            <div className="w-48 h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="w-64 h-3 bg-slate-200 dark:bg-slate-800 rounded-md" />
          </div>
        ) : parsed ? (
          <div className="space-y-6 animate-fadeIn">
            {/* Header: Company, Role & Save CTA */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-50">
                  {parsed.role || "Unknown Role"}
                </h3>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">
                  {parsed.company || "Unknown Company"}
                </p>
              </div>
              <button
                onClick={handleSaveToTracker}
                className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/10 cursor-pointer"
              >
                <FolderPlus size={16} /> Save to Tracker
              </button>
            </div>

            {/* Grid details */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Location */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex items-start gap-3">
                <div className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-500 rounded-lg shrink-0">
                  <MapPin size={16} />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Location</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{parsed.location || "—"}</span>
                </div>
              </div>

              {/* Salary */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex items-start gap-3">
                <div className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-500 rounded-lg shrink-0">
                  <DollarSign size={16} />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Salary</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate block max-w-[100px]" title={parsed.salary}>
                    {parsed.salary || "—"}
                  </span>
                </div>
              </div>

              {/* Experience */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex items-start gap-3">
                <div className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-500 rounded-lg shrink-0">
                  <Briefcase size={16} />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Experience</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{parsed.experience || "—"}</span>
                </div>
              </div>

              {/* Deadline */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex items-start gap-3">
                <div className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-500 rounded-lg shrink-0">
                  <Calendar size={16} />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Deadline</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{parsed.deadline || "—"}</span>
                </div>
              </div>
            </div>

            {/* Extracted Skills */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3">
                Extracted Skills & Requirements
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {parsed.skills && parsed.skills.length > 0 ? (
                  parsed.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-violet-500/10 text-violet-700 dark:text-violet-400 border border-violet-500/10"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-[10px] text-slate-400">None detected</span>
                )}
              </div>
            </div>

            {/* Responsibilities & Benefits List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Responsibilities */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-1.5">
                  <CheckCircle size={14} className="text-violet-600" /> Main Responsibilities
                </h4>
                <ul className="space-y-2 text-[11px] text-slate-600 dark:text-slate-400 list-disc pl-4 leading-relaxed">
                  {parsed.responsibilities?.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                  {(!parsed.responsibilities || parsed.responsibilities.length === 0) && (
                    <li className="list-none text-slate-400 italic">No details found.</li>
                  )}
                </ul>
              </div>

              {/* Benefits */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-1.5">
                  <Clock size={14} className="text-violet-600" /> Perks & Benefits
                </h4>
                <ul className="space-y-2 text-[11px] text-slate-600 dark:text-slate-400 list-disc pl-4 leading-relaxed">
                  {parsed.benefits?.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                  {(!parsed.benefits || parsed.benefits.length === 0) && (
                    <li className="list-none text-slate-400 italic">No details found.</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm h-full flex flex-col justify-center items-center text-center py-20 text-slate-400">
            <FileCode size={42} className="text-slate-300 dark:text-slate-700 mb-3 animate-pulse" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No Parsing Generated
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              Paste the target job description text on the left to extract structured metadata, skills, benefits, and save directly to your board.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
