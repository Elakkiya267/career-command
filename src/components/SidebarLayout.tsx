import React from "react";
import {
  LayoutDashboard,
  Kanban,
  FileSearch,
  MessageSquare,
  Video,
  FileCode,
  FolderOpen,
  Settings as SettingsIcon,
  Sun,
  Moon,
  Compass,
  Menu,
  X
} from "lucide-react";
import { type UserSettings } from "../services/api.js";

export type TabId =
  | "dashboard"
  | "tracker"
  | "resume"
  | "message"
  | "interview"
  | "parser"
  | "documents"
  | "settings";

interface SidebarLayoutProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  children: React.ReactNode;
  userSettings?: UserSettings | null;
}

export const SidebarLayout: React.FC<SidebarLayoutProps> = ({
  activeTab,
  setActiveTab,
  theme,
  toggleTheme,
  children,
  userSettings
}) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "tracker", label: "Job Tracker", icon: Kanban },
    { id: "resume", label: "AI Resume Analyzer", icon: FileSearch },
    { id: "message", label: "AI Message Generator", icon: MessageSquare },
    { id: "interview", label: "Interview Prep", icon: Video },
    { id: "parser", label: "AI JD Parser", icon: FileCode },
    { id: "documents", label: "Documents", icon: FolderOpen },
    { id: "settings", label: "Settings", icon: SettingsIcon }
  ] as const;

  const activeItem = menuItems.find((item) => item.id === activeTab);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-violet-600 rounded-lg text-white">
            <Compass size={18} />
          </div>
          <span className="font-bold text-sm tracking-tight text-slate-800 dark:text-slate-200">
            Career Command
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      {/* Sidebar - Desktop & Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform md:transform-none transition-transform duration-200 ease-in-out flex flex-col justify-between ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col pt-5 px-4 overflow-y-auto flex-1">
          {/* Logo Branding */}
          <div className="flex items-center gap-3 px-2 mb-6">
            <div className="p-2 bg-violet-600 rounded-xl text-white shadow-md shadow-violet-500/10">
              <Compass size={22} />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-slate-50">
                Career Command
              </span>
              <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                Centre
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-slate-50"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  <Icon size={18} className={isActive ? "text-violet-600" : ""} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer controls (Theme & Profile) */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-xs font-bold text-teal-700 dark:text-teal-300 shrink-0">
              {userSettings?.userName
                ? userSettings.userName
                    .split(" ")
                    .slice(0, 2)
                    .map((w) => w[0]?.toUpperCase())
                    .join("")
                : "CP"}
            </div>
            <div className="flex flex-col max-w-[120px]">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                {userSettings?.userName || "Candidate Profile"}
              </span>
              <span className="text-[9px] text-slate-500 truncate">
                {userSettings?.userTitle || "Standard Member"}
              </span>
            </div>
          </div>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 transition-colors shadow-sm"
            title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </aside>

      {/* Overlay for mobile drawer */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/20 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        {/* Sticky Header Topbar */}
        <header className="sticky top-0 z-20 hidden md:flex items-center justify-between px-8 py-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {activeItem?.label || "Command Centre"}
          </h1>
          <div className="flex items-center gap-4 text-xs">
            <div className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-full font-medium">
              V1.0 Stable
            </div>
            <div className="w-px h-4 bg-slate-200 dark:bg-slate-800" />
            <span className="text-slate-500 font-medium">
              Connected to Local SQLite API
            </span>
          </div>
        </header>

        {/* Inner Page View */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto focus:outline-none">
          {children}
        </main>
      </div>
    </div>
  );
};
