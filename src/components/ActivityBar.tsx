import React from "react";
import {
  Files,
  Search,
  Sparkles,
  Cloud,
  Settings,
  GitBranch,
} from "lucide-react";

export type SidebarView = "explorer" | "search" | "composer" | "cloud" | "settings";

interface ActivityBarProps {
  activeView: SidebarView;
  setActiveView: (view: SidebarView) => void;
  isOpen: boolean;
  toggleSidebar: () => void;
}

export const ActivityBar: React.FC<ActivityBarProps> = ({
  activeView,
  setActiveView,
  isOpen,
  toggleSidebar,
}) => {
  const items: Array<{ id: SidebarView; label: string; icon: React.ReactNode }> = [
    { id: "explorer", label: "Explorer (Ctrl+Shift+E)", icon: <Files size={18} /> },
    { id: "search", label: "Search (Ctrl+Shift+F)", icon: <Search size={18} /> },
    { id: "composer", label: "AI Composer (Ctrl+L)", icon: <Sparkles size={18} className="text-blue-400" /> },
    { id: "cloud", label: "Blockhost Cloud & VPS", icon: <Cloud size={18} /> },
  ];

  return (
    <aside className="w-12 h-full bg-zinc-950 border-r border-zinc-800 flex flex-col items-center justify-between py-2 select-none z-20">
      <div className="flex flex-col items-center gap-1 w-full">
        {items.map((item) => {
          const isActive = isOpen && activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (activeView === item.id && isOpen) {
                  toggleSidebar();
                } else {
                  setActiveView(item.id);
                  if (!isOpen) toggleSidebar();
                }
              }}
              title={item.label}
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all relative ${
                isActive
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900"
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-blue-500 rounded-r"></span>
              )}
              {item.icon}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-1 w-full">
        <button
          onClick={() => {
            setActiveView("settings");
            if (!isOpen) toggleSidebar();
          }}
          title="Settings & AI Model"
          className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
            isOpen && activeView === "settings"
              ? "bg-zinc-800 text-white"
              : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900"
          }`}
        >
          <Settings size={18} />
        </button>
      </div>
    </aside>
  );
};
