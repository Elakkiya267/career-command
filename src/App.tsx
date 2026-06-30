import { useState, useEffect } from "react";
import { SidebarLayout, type TabId } from "./components/SidebarLayout.js";
import { ToastProvider } from "./components/Toast.js";
import { Dashboard } from "./pages/Dashboard.js";
import { JobTracker } from "./pages/JobTracker.js";
import { ResumeAnalyzer } from "./pages/ResumeAnalyzer.js";
import { MessageGenerator } from "./pages/MessageGenerator.js";
import { InterviewPreparation } from "./pages/InterviewPrep.js";
import { JobParser } from "./pages/JobParser.js";
import { Documents } from "./pages/Documents.js";
import { Settings } from "./pages/Settings.js";
import { api, type UserSettings } from "./services/api.js";

function AppContent() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);

  useEffect(() => {
    // Read theme preference and profile from backend database settings on startup
    async function initSettings() {
      try {
        const settings = await api.settings.get();
        setUserSettings(settings);
        const preferredTheme = (settings.theme as "light" | "dark") || "dark";
        setTheme(preferredTheme);
        if (preferredTheme === "dark") {
          document.body.classList.add("dark");
        } else {
          document.body.classList.remove("dark");
        }
      } catch (err) {
        console.error("Failed to load initial settings:", err);
        // Fallback to dark theme by default
        document.body.classList.add("dark");
      }
    }
    initSettings();
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    if (nextTheme === "dark") {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
    // Update theme setting in the background
    api.settings.update({ theme: nextTheme }).catch((err) => {
      console.error("Failed to persist theme setting change:", err);
    });
  };

  const handleSettingsUpdate = (updated: UserSettings) => {
    setUserSettings(updated);
  };

  return (
    <SidebarLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      theme={theme}
      toggleTheme={toggleTheme}
      userSettings={userSettings}
    >
      {activeTab === "dashboard" && <Dashboard />}
      {activeTab === "tracker" && <JobTracker />}
      {activeTab === "resume" && <ResumeAnalyzer />}
      {activeTab === "message" && <MessageGenerator />}
      {activeTab === "interview" && <InterviewPreparation />}
      {activeTab === "parser" && <JobParser setActiveTab={setActiveTab} />}
      {activeTab === "documents" && <Documents />}
      {activeTab === "settings" && (
        <Settings
          theme={theme}
          setTheme={setTheme}
          onSettingsUpdate={handleSettingsUpdate}
        />
      )}
    </SidebarLayout>
  );
}

function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}

export default App;
