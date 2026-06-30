import React, { useState, useEffect } from "react";
import {
  FileUp,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  Sparkles,
  History,
  FileSearch
} from "lucide-react";
import { api, type ResumeAnalysis } from "../services/api.js";
import { useToast } from "../components/Toast.js";

interface HistoryItem extends ResumeAnalysis {
  id: string;
  resumeName: string;
  jobDescription: string;
  createdAt: string;
}

export const ResumeAnalyzer: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [pastedResumeText, setPastedResumeText] = useState("");
  const [jdText, setJdText] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ResumeAnalysis | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<"upload" | "paste">("upload");

  const { showToast } = useToast();

  const loadHistory = async () => {
    try {
      const data = await api.ai.getHistory();
      setHistory(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (selected.type !== "application/pdf") {
        showToast("Please upload a PDF file only.", "error");
        return;
      }
      setFile(selected);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jdText.trim()) {
      showToast("Job Description is required.", "error");
      return;
    }

    if (activeTab === "upload" && !file) {
      showToast("Please upload your PDF resume.", "error");
      return;
    }

    if (activeTab === "paste" && !pastedResumeText.trim()) {
      showToast("Please paste your resume text.", "error");
      return;
    }

    try {
      setLoading(true);
      setResults(null);

      const formData = new FormData();
      formData.append("jdText", jdText);
      
      if (activeTab === "upload" && file) {
        formData.append("resume", file);
      } else {
        formData.append("pastedResumeText", pastedResumeText);
      }

      const analysis = await api.ai.analyzeResume(formData);
      setResults(analysis);
      showToast("Resume analysis completed successfully!", "success");
      loadHistory();
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Failed to analyze resume.", "error");
    } finally {
      setLoading(false);
    }
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setResults({
      atsScore: item.atsScore,
      matchedSkills: item.matchedSkills,
      missingSkills: item.missingSkills,
      suggestions: item.suggestions,
      bulletImprovements: item.bulletImprovements
    });
    setJdText(item.jobDescription);
    showToast("Loaded historical analysis.", "info");
  };


  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Inputs Form Section */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={18} className="text-violet-600" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              New Resume Audit
            </h3>
          </div>

          <form onSubmit={handleAnalyze} className="space-y-4 text-xs">
            {/* Resume Upload Selector */}
            <div className="space-y-2">
              <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg mb-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("upload")}
                  className={`flex-1 py-1.5 rounded-md font-semibold text-center ${
                    activeTab === "upload"
                      ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                  }`}
                >
                  Upload PDF
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("paste")}
                  className={`flex-1 py-1.5 rounded-md font-semibold text-center ${
                    activeTab === "paste"
                      ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                  }`}
                >
                  Paste Text
                </button>
              </div>

              {activeTab === "upload" ? (
                <div className="border border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center hover:border-violet-500 transition-colors relative cursor-pointer group">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <FileUp size={24} className="text-slate-400 mx-auto mb-2 group-hover:text-violet-500 transition-colors" />
                  <span className="block font-bold text-slate-700 dark:text-slate-300">
                    {file ? file.name : "Select PDF Resume"}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "Accepts PDF up to 10MB"}
                  </span>
                </div>
              ) : (
                <div className="space-y-1">
                  <textarea
                    value={pastedResumeText}
                    onChange={(e) => setPastedResumeText(e.target.value)}
                    placeholder="Paste the raw text of your resume here..."
                    rows={6}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                  />
                </div>
              )}
            </div>

            {/* Target Job Description */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-300">
                Target Job Description *
              </label>
              <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste the target job description to match keywords..."
                rows={8}
                required
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white font-bold rounded-xl shadow-md shadow-violet-500/10 cursor-pointer flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-t-2 border-white" />
                  Auditing Resume...
                </>
              ) : (
                <>
                  <FileSearch size={16} /> Analyze Match
                </>
              )}
            </button>
          </form>
        </div>

        {/* History Accordion */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <History size={18} className="text-slate-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Audit History
            </h3>
          </div>
          <div className="space-y-2.5 max-h-56 overflow-y-auto">
            {history.length > 0 ? (
              history.map((item) => (
                <div
                  key={item.id}
                  onClick={() => loadHistoryItem(item)}
                  className="p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 border border-slate-100 dark:border-slate-800/50 rounded-xl cursor-pointer flex items-center justify-between transition-colors"
                >
                  <div className="flex flex-col min-w-0 pr-2">
                    <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">
                      {item.resumeName}
                    </span>
                    <span className="text-[9px] text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-violet-600 dark:text-violet-400">
                    {item.atsScore}%
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center text-[10px] text-slate-400 py-4 font-medium">
                No past audits found.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Audit Results Panel Section */}
      <div className="lg:col-span-2 space-y-6">
        {loading ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm h-full flex flex-col justify-center items-center text-center py-20 space-y-4 animate-pulse">
            <div className="w-16 h-16 bg-slate-200 dark:bg-slate-800 rounded-full" />
            <div className="w-48 h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="w-64 h-3 bg-slate-200 dark:bg-slate-800 rounded-md" />
          </div>
        ) : results ? (
          <div className="space-y-6 animate-fadeIn">
            {/* Header: Score Gauge card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center gap-6">
              {/* Circular SVG Gauge */}
              <div className="relative shrink-0 w-24 h-24">
                <svg className="w-full h-full transform -rotate-95" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100 dark:text-slate-800"
                    strokeWidth="3"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={`transition-all duration-1000 ease-out ${
                      results.atsScore >= 80
                        ? "stroke-emerald-500"
                        : results.atsScore >= 60
                        ? "stroke-amber-500"
                        : "stroke-rose-500"
                    }`}
                    strokeDasharray={`${results.atsScore}, 100`}
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className="text-xl font-black text-slate-950 dark:text-slate-50 leading-none">
                    {results.atsScore}
                  </span>
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                    Match
                  </span>
                </div>
              </div>

              <div className="text-center sm:text-left">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-55">
                  ATS Alignment Rating
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md">
                  {results.atsScore >= 80
                    ? "Excellent match! Your resume incorporates primary keywords and aligns closely with the role profile requirements."
                    : results.atsScore >= 60
                    ? "Moderate keyword alignment. Consider adjusting bullet points to include missing qualifications highlighted below."
                    : "Low keyword density match. We recommend expanding your experience summaries to address missing criteria."}
                </p>
              </div>
            </div>

            {/* Matched vs Missing Skills */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Matched Skills */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div className="mb-3">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <CheckCircle size={14} className="text-emerald-500" /> Matched Skills & Keywords
                  </h4>
                </div>
                <div className="flex flex-wrap gap-1.5 flex-1 items-start">
                  {results.matchedSkills && results.matchedSkills.length > 0 ? (
                    results.matchedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/10"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-slate-400 font-medium">None detected</span>
                  )}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div className="mb-3">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <AlertCircle size={14} className="text-rose-500" /> Missing Core Keywords
                  </h4>
                </div>
                <div className="flex flex-wrap gap-1.5 flex-1 items-start">
                  {results.missingSkills && results.missingSkills.length > 0 ? (
                    results.missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/10 animate-pulse"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-emerald-500 font-semibold">Perfect alignment! No missing skills.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Improvement Suggestions */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-1.5">
                <HelpCircle size={14} className="text-violet-500" /> ATS Suggestions
              </h4>
              <ul className="space-y-2 text-[11px] text-slate-600 dark:text-slate-300 list-disc pl-4">
                {results.suggestions?.map((sug, i) => (
                  <li key={i} className="leading-relaxed">
                    {sug}
                  </li>
                ))}
              </ul>
            </div>

            {/* Bullet Point Improvements */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-amber-500" /> Professional Bullet Point Optimizations
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Action-oriented rewrites to boost keyword density and highlight measurable impact.
                </p>
              </div>

              <div className="space-y-4">
                {results.bulletImprovements?.map((item, i) => (
                  <div
                    key={i}
                    className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/50 dark:border-slate-800/70 flex flex-col gap-2"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Original */}
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">
                          Your Original text
                        </span>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 line-through leading-relaxed">
                          {item.original}
                        </p>
                      </div>

                      {/* Improved */}
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-wide flex items-center gap-1">
                          ATS Optimized <Sparkles size={10} />
                        </span>
                        <p className="text-[11px] text-emerald-800 dark:text-emerald-300 font-medium leading-relaxed">
                          {item.improved}
                        </p>
                      </div>
                    </div>

                    {/* Reason */}
                    <div className="pt-2 border-t border-slate-200/40 dark:border-slate-700/50 mt-1">
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        <span className="font-bold text-slate-600 dark:text-slate-300">Strategy:</span> {item.reason}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm h-full flex flex-col justify-center items-center text-center py-20 text-slate-400">
            <FileSearch size={42} className="text-slate-300 dark:text-slate-700 mb-3" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No Analysis Loaded
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Upload your resume and enter the job description, or select an entry from the history log to view details.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
