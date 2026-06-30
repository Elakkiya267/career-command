import React, { useState } from "react";
import {
  MessageSquare,
  Sparkles,
  Copy,
  Check,
  Send,
  Globe,
  Mail,
  UserCheck,
  ThumbsUp
} from "lucide-react";
import { api } from "../services/api.js";
import { useToast } from "../components/Toast.js";

const MESSAGE_TYPES = [
  { id: "linkedin", label: "LinkedIn Connect", icon: Globe },
  { id: "referral", label: "Referral Request", icon: UserCheck },
  { id: "cold_email", label: "Cold Outreach Email", icon: Mail },
  { id: "follow_up", label: "Application Follow-up", icon: Send },
  { id: "thank_you", label: "Post-Interview Thank You", icon: ThumbsUp }
] as const;

const TONES = [
  { id: "professional", label: "Professional" },
  { id: "friendly", label: "Friendly" },
  { id: "confident", label: "Confident" },
  { id: "concise", label: "Concise" }
] as const;

export const MessageGenerator: React.FC = () => {
  const [type, setType] = useState<string>("linkedin");
  const [tone, setTone] = useState<string>("professional");
  
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [details, setDetails] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [copied, setCopied] = useState(false);

  const { showToast } = useToast();

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      showToast("Company name and job role are required.", "error");
      return;
    }

    try {
      setLoading(true);
      setSubject("");
      setBody("");
      
      const response = await api.ai.generateMessage({
        type,
        tone,
        company,
        role,
        details
      });

      setSubject(response.subject || "");
      setBody(response.body);
      showToast("Outreach copy generated successfully!", "success");
    } catch (err) {
      showToast("Failed to generate outreach copy.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    const fullText = subject ? `Subject: ${subject}\n\n${body}` : body;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    showToast("Copied to clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Parameter Settings */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={18} className="text-violet-600" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Message Parameters
            </h3>
          </div>

          <form onSubmit={handleGenerate} className="space-y-4 text-xs">
            {/* Outreach Type */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-350">
                Message Template Type
              </label>
              <div className="flex flex-col gap-1.5 mt-1">
                {MESSAGE_TYPES.map((t) => {
                  const Icon = t.icon;
                  const isSelected = type === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setType(t.id)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left font-medium transition-all ${
                        isSelected
                          ? "bg-violet-500/10 border-violet-500/30 text-violet-700 dark:text-violet-400"
                          : "border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <Icon size={14} />
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tone Selector */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-350">
                Communication Tone
              </label>
              <div className="grid grid-cols-2 gap-1.5 mt-1">
                {TONES.map((t) => {
                  const isSelected = tone === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTone(t.id)}
                      className={`py-1.5 rounded-lg border text-center font-medium transition-all ${
                        isSelected
                          ? "bg-slate-150 border-slate-300 dark:bg-slate-800 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          : "border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Details */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-350">
                Company Name *
              </label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Stripe, Linear"
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-350">
                Target Role *
              </label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Technical Product Manager"
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-350">
                Additional context / details
              </label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Mention specific mutual connections, projects, cover letter highlights, or context..."
                rows={3}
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
                  Generating copy...
                </>
              ) : (
                <>
                  <MessageSquare size={16} /> Generate Outreach Copy
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Output Panel */}
      <div className="lg:col-span-2 space-y-6">
        {loading ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm h-full flex flex-col justify-center items-center text-center py-20 space-y-4 animate-pulse">
            <div className="w-12 h-12 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="w-48 h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="w-64 h-3 bg-slate-200 dark:bg-slate-800 rounded-md" />
          </div>
        ) : body ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between h-full">
            <div className="space-y-4 flex-1">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Generated Copy
                </span>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-[11px] font-bold text-violet-600 dark:text-violet-400 hover:text-violet-800 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check size={14} className="text-emerald-500" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={14} /> Copy Copy
                    </>
                  )}
                </button>
              </div>

              {/* Subject (if email template) */}
              {subject && (
                <div className="space-y-1 text-xs">
                  <label className="font-semibold text-slate-400">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full p-2.5 border border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/25 rounded-xl font-bold dark:text-slate-100"
                  />
                </div>
              )}

              {/* Body */}
              <div className="space-y-1 text-xs flex flex-col h-[60%]">
                <label className="font-semibold text-slate-400">Body</label>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full flex-1 p-3 border border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/25 rounded-xl leading-relaxed resize-none dark:text-slate-100 font-mono text-[11px]"
                  rows={14}
                />
              </div>
            </div>

            <div className="text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center gap-1 mt-2">
              <Sparkles size={12} className="text-amber-500 animate-pulse" />
              <span>
                Tip: You can edit placeholders like [Recruiter Name] directly in the text console before copying.
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm h-full flex flex-col justify-center items-center text-center py-20 text-slate-400">
            <MessageSquare size={42} className="text-slate-300 dark:text-slate-700 mb-3 animate-pulse" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Outreach Writer Ready
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              Fill in the parameters on the left and trigger the generator to craft professional cold-reach, referrals, and thank-you templates.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
