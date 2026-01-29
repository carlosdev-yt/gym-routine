"use client"

import { cn } from "@/lib/utils"
import { 
  LayoutDashboard, 
  Dumbbell, 
  Play, 
  BarChart3, 
  CalendarDays
} from "lucide-react"

type View = "dashboard" | "routine" | "training" | "statistics" | "calendar"

interface MobileNavProps {
  currentView: View
  onViewChange: (view: View) => void
  hasActiveSession: boolean
}

const menuItems = [
  { id: "dashboard" as const, label: "Inicio", icon: LayoutDashboard },
  { id: "routine" as const, label: "Rutina", icon: Dumbbell },
  { id: "training" as const, label: "Entrenar", icon: Play },
  { id: "statistics" as const, label: "Stats", icon: BarChart3 },
  { id: "calendar" as const, label: "Calendario", icon: CalendarDays },
]

export function MobileNav({ currentView, onViewChange, hasActiveSession }: MobileNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 backdrop-blur-xl safe-area-bottom">
      <div className="flex items-center justify-around px-2 py-2">
        {menuItems.map((item) => {
          const isActive = currentView === item.id
          const isTraining = item.id === "training"
          const isDisabled = isTraining && !hasActiveSession
          const showPulse = isTraining && hasActiveSession
          
          return (
            <button
              key={item.id}
              onClick={() => {
                if (isDisabled) return
                onViewChange(item.id)
              }}
              disabled={isDisabled}
              className={cn(
                "relative flex flex-col items-center gap-1 rounded-2xl px-4 py-2 transition-all duration-200",
                isActive 
                  ? "bg-primary text-primary-foreground scale-105" 
                  : "text-muted-foreground hover:text-foreground",
                isDisabled && "opacity-40 cursor-not-allowed"
              )}
            >
              <div className="relative">
                <item.icon className={cn(
                  "h-5 w-5 transition-transform",
                  isActive && "scale-110"
                )} />
                {showPulse && !isActive && (
                  <span className="absolute -right-1 -top-1 flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
                  </span>
                )}
              </div>
              <span className={cn(
                "text-[10px] font-medium",
                isActive && "font-semibold"
              )}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
