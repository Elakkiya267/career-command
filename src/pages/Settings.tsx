import React, { useState, useEffect } from "react";
import {
  Save,
  Key,
  Laptop,
  Mail,
  ShieldAlert,
  Moon,
  Sun,
  User
} from "lucide-react";
import { api, type UserSettings } from "../services/api.js";
import { useToast } from "../components/Toast.js";

interface SettingsProps {
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
  onSettingsUpdate?: (settings: UserSettings) => void;
}

export const Settings: React.FC<SettingsProps> = ({ theme, setTheme, onSettingsUpdate }) => {
  const [, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [lemmaApiKey, setLemmaApiKey] = useState("");
  const [lemmaApiUrl, setLemmaApiUrl] = useState("https://api.lemma.work");
  const [openaiApiKey, setOpenaiApiKey] = useState("");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [interviewReminders, setInterviewReminders] = useState(true);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userTitle, setUserTitle] = useState("");

  const { showToast } = useToast();

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await api.settings.get();
        setSettings(data);
        setLemmaApiKey(data.lemmaApiKey || "");
        setLemmaApiUrl(data.lemmaApiUrl || "https://api.lemma.work");
        setOpenaiApiKey(data.openaiApiKey || "");
        setEmailNotifications(data.emailNotifications);
        setInterviewReminders(data.interviewReminders);
        setUserName(data.userName || "");
        setUserEmail(data.userEmail || "");
        setUserTitle(data.userTitle || "");
      } catch (err) {
        showToast("Failed to load settings configuration.", "error");
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, [showToast]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        lemmaApiKey,
        lemmaApiUrl,
        openaiApiKey,
        theme,
        emailNotifications,
        interviewReminders,
        userName,
        userEmail,
        userTitle,
      };

      const updated = await api.settings.update(payload);
      setSettings(updated);
      if (onSettingsUpdate) onSettingsUpdate(updated);
      showToast("Configurations saved successfully!", "success");
    } catch (err) {
      showToast("Failed to save settings.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleThemeToggle = (newTheme: "light" | "dark") => {
    setTheme(newTheme);
    if (newTheme === "dark") {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
  };

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-violet-600" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 md:text-2xl">
          System Settings
        </h2>
        <p className="text-slate-500 text-sm mt-0.5">
          Configure API endpoints, credentials, profile aesthetics, and alert rules.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* User Profile */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <User size={16} className="text-teal-600" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              User Profile
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="e.g. Ravi Kumar"
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-teal-500 dark:text-slate-200"
              />
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder="ravi@example.com"
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-teal-500 dark:text-slate-200"
              />
            </div>

            {/* Professional Title */}
            <div className="space-y-1 md:col-span-2">
              <label className="font-semibold text-slate-600 dark:text-slate-300">
                Professional Headline / Title
              </label>
              <input
                type="text"
                value={userTitle}
                onChange={(e) => setUserTitle(e.target.value)}
                placeholder="e.g. Full Stack Developer • Open to Work"
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-teal-500 dark:text-slate-200"
              />
              <span className="text-[10px] text-slate-400 block mt-1">
                Shown in the sidebar profile section.
              </span>
            </div>
          </div>
        </div>
        {/* API Credentials */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Key size={16} className="text-violet-600" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              AI Integrations API Credentials
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {/* Lemma API key */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-300">
                Lemma API Authorization Key
              </label>
              <input
                type="password"
                value={lemmaApiKey}
                onChange={(e) => setLemmaApiKey(e.target.value)}
                placeholder="lemma_token_..."
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200 font-mono"
              />
              <span className="text-[10px] text-slate-400 block mt-1">
                Generated from your Lemma workspace credentials console.
              </span>
            </div>

            {/* Lemma API URL */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-300">
                Lemma Workspace Endpoint URL
              </label>
              <input
                type="url"
                value={lemmaApiUrl}
                onChange={(e) => setLemmaApiUrl(e.target.value)}
                placeholder="https://api.lemma.work"
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200 font-mono"
              />
            </div>

            {/* Divider */}
            <div className="border-t border-slate-100 dark:border-slate-800 my-2" />

            {/* OpenAI API Key */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600 dark:text-slate-300">
                OpenAI Developer API Key
              </label>
              <input
                type="password"
                value={openaiApiKey}
                onChange={(e) => setOpenaiApiKey(e.target.value)}
                placeholder="sk-proj-..."
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200 font-mono"
              />
              <span className="text-[10px] text-slate-400 block mt-1 flex items-center gap-1">
                <ShieldAlert size={12} className="text-amber-500 shrink-0" />
                Your keys are stored locally in the workspace database. Leave blank to run operations under Demo sandbox mock data.
              </span>
            </div>
          </div>
        </div>

        {/* Theme Preferences */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Laptop size={16} className="text-violet-600" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Appearance Settings
            </h3>
          </div>

          <div className="space-y-2">
            <label className="font-semibold text-slate-600 dark:text-slate-300">
              Interface Theme Mode
            </label>
            <div className="flex gap-4">
              {/* Light */}
              <button
                type="button"
                onClick={() => handleThemeToggle("light")}
                className={`flex-1 py-3 px-4 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all ${
                  theme === "light"
                    ? "bg-violet-500/10 border-violet-500/30 text-violet-700"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500"
                }`}
              >
                <Sun size={16} /> Light Theme
              </button>

              {/* Dark */}
              <button
                type="button"
                onClick={() => handleThemeToggle("dark")}
                className={`flex-1 py-3 px-4 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all ${
                  theme === "dark"
                    ? "bg-violet-500/10 border-violet-500/30 text-violet-400"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500"
                }`}
              >
                <Moon size={16} /> Dark Theme
              </button>
            </div>
          </div>
        </div>

        {/* Notifications & Toggles */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Mail size={16} className="text-violet-600" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Notification Preferences
            </h3>
          </div>

          <div className="space-y-4">
            {/* Email Notifications */}
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200 block">
                  Email Alerts & Activity Summaries
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5">
                  Receive summary updates regarding your response rates and upcoming interviews.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEmailNotifications(!emailNotifications)}
                className={`w-10 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ${
                  emailNotifications ? "bg-violet-600" : "bg-slate-200 dark:bg-slate-800"
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    emailNotifications ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Reminders */}
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200 block">
                  Upcoming Interview reminders
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5">
                  Display notifications prior to scheduled technical screens or panel rounds.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInterviewReminders(!interviewReminders)}
                className={`w-10 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ${
                  interviewReminders ? "bg-violet-600" : "bg-slate-200 dark:bg-slate-800"
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    interviewReminders ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Submit Save */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-1.5 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white rounded-xl font-bold shadow-md shadow-violet-500/10 cursor-pointer"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-3.5 w-3.5 border-t-2 border-white" />
                Saving settings...
              </>
            ) : (
              <>
                <Save size={16} /> Save Configurations
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
