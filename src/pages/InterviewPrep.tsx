import React, { useState } from "react";
import {
  Video,
  Sparkles,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Building,
  Target,
  FileText
} from "lucide-react";
import { api, type InterviewPrep } from "../services/api.js";
import { useToast } from "../components/Toast.js";

export const InterviewPreparation: React.FC = () => {
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [prep, setPrep] = useState<InterviewPrep | null>(null);
  
  // Accordion state
  const [expandedQuestionIdx, setExpandedQuestionIdx] = useState<number | null>(0);
  // Checklist state
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);

  const { showToast } = useToast();

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jdText.trim()) {
      showToast("Job Description is required.", "error");
      return;
    }

    try {
      setLoading(true);
      setPrep(null);
      setCompletedTopics([]);
      
      const response = await api.ai.prepareInterview(jdText);
      setPrep(response);
      showToast("Interview prep guide compiled!", "success");
    } catch (err) {
      showToast("Failed to compile interview guide.", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleTopic = (topic: string) => {
    if (completedTopics.includes(topic)) {
      setCompletedTopics(completedTopics.filter((t) => t !== topic));
    } else {
      setCompletedTopics([...completedTopics, topic]);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Parameters Panel */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Video size={18} className="text-violet-600" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Interview Planner
            </h3>
          </div>

          <form onSubmit={handleGenerate} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-350">
                Paste Job Description
              </label>
              <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste the target Job Description to generate behavioral questions and technical concepts to review..."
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
                  Compiling Guide...
                </>
              ) : (
                <>
                  <Sparkles size={16} /> Compile Prep Guide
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
        ) : prep ? (
          <div className="space-y-6 animate-fadeIn">
            {/* Grid: Company & Role Summaries */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Company Summary */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-950/20 text-violet-600 shrink-0">
                  <Building size={18} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Company Briefing
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {prep.companySummary}
                  </p>
                </div>
              </div>

              {/* Role Summary */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-950/20 text-violet-600 shrink-0">
                  <Target size={18} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Role Summary
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {prep.roleSummary}
                  </p>
                </div>
              </div>
            </div>

            {/* Checklist: Topics to Revise */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-1.5">
                <BookOpen size={14} className="text-violet-500" /> Topics to Revise
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {prep.topicsToRevise?.map((topic) => {
                  const isDone = completedTopics.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => toggleTopic(topic)}
                      className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/45 dark:border-slate-800/50 rounded-xl hover:border-slate-350 dark:hover:border-slate-700 transition-colors text-left"
                    >
                      {isDone ? (
                        <CheckSquare size={16} className="text-emerald-500 shrink-0" />
                      ) : (
                        <Square size={16} className="text-slate-400 shrink-0" />
                      )}
                      <span className={`text-[11px] font-medium truncate ${isDone ? "line-through text-slate-400" : "text-slate-700 dark:text-slate-300"}`}>
                        {topic}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STAR Question Bank */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-0.5">
                  STAR Question Bank
                </h4>
                <p className="text-[10px] text-slate-450">
                  Anticipated technical and behavioral questions formatted under the STAR methodology.
                </p>
              </div>

              <div className="space-y-2.5">
                {prep.questions?.map((item, idx) => {
                  const isExpanded = expandedQuestionIdx === idx;
                  return (
                    <div
                      key={idx}
                      className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
                    >
                      {/* Accordion Trigger */}
                      <button
                        type="button"
                        onClick={() => setExpandedQuestionIdx(isExpanded ? null : idx)}
                        className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-800/25 flex items-center justify-between text-left transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0 pr-4">
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide shrink-0 ${
                            item.type === "technical"
                              ? "bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400"
                              : "bg-purple-100 text-purple-800 dark:bg-purple-950/30 dark:text-purple-400"
                          }`}>
                            {item.type}
                          </span>
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                            {item.question}
                          </span>
                        </div>
                        <span className="text-slate-400">
                          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </span>
                      </button>

                      {/* Accordion Content */}
                      {isExpanded && (
                        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3.5 text-xs bg-white dark:bg-slate-900">
                          {/* STAR Details */}
                          <div className="space-y-2">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                              STAR Methodology Answer
                            </span>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                              <div className="p-2.5 bg-slate-50 dark:bg-slate-800/30 border border-slate-150 dark:border-slate-800/50 rounded-xl">
                                <span className="text-[9px] font-extrabold text-violet-600 uppercase">Situation</span>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{item.starAnswer.situation}</p>
                              </div>
                              <div className="p-2.5 bg-slate-50 dark:bg-slate-800/30 border border-slate-150 dark:border-slate-800/50 rounded-xl">
                                <span className="text-[9px] font-extrabold text-violet-600 uppercase">Task</span>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{item.starAnswer.task}</p>
                              </div>
                              <div className="p-2.5 bg-slate-50 dark:bg-slate-800/30 border border-slate-150 dark:border-slate-800/50 rounded-xl">
                                <span className="text-[9px] font-extrabold text-violet-600 uppercase">Action</span>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{item.starAnswer.action}</p>
                              </div>
                              <div className="p-2.5 bg-slate-50 dark:bg-slate-800/30 border border-slate-150 dark:border-slate-800/50 rounded-xl">
                                <span className="text-[9px] font-extrabold text-violet-600 uppercase">Result</span>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{item.starAnswer.result}</p>
                              </div>
                            </div>
                          </div>

                          {/* Evaluation Tips */}
                          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                            <span className="text-[9px] font-bold text-amber-500 uppercase tracking-wider block">
                              Evaluation Advice
                            </span>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 italic leading-relaxed">
                              {item.tips}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Facts Cheat Sheet */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-1.5">
                <FileText size={14} className="text-violet-500" /> Executive Prep Cheat Sheet
              </h4>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-150 dark:border-slate-800/50 text-[11px] leading-relaxed dark:text-slate-300 font-mono whitespace-pre-wrap">
                {prep.cheatSheet}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm h-full flex flex-col justify-center items-center text-center py-20 text-slate-400">
            <Video size={42} className="text-slate-300 dark:text-slate-700 mb-3 animate-pulse" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No Guide Compiled
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              Provide the job description guidelines on the left to compile summaries, technical topics, behavioral questions, and cheat sheet materials.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
