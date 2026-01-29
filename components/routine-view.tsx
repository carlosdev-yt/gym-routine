"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dumbbell, ChevronDown, ChevronUp } from "lucide-react"
import { useState } from "react"
import type { WorkoutDayWithExercises } from "@/lib/types"

interface RoutineViewProps {
  workoutDays: WorkoutDayWithExercises[]
}

const muscleGroupColors: Record<string, string> = {
  "Pecho": "bg-rose-500/20 text-rose-400 border-rose-500/30",
  "Espalda": "bg-blue-500/20 text-blue-400 border-blue-500/30",
  "Hombros": "bg-amber-500/20 text-amber-400 border-amber-500/30",
  "Biceps": "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  "Triceps": "bg-violet-500/20 text-violet-400 border-violet-500/30",
  "Piernas": "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  "Core": "bg-orange-500/20 text-orange-400 border-orange-500/30",
}

const dayEmojis: Record<number, string> = {
  1: "💪",
  2: "🏋️",
  3: "🔥",
  4: "🦵",
  5: "⚡"
}

const dayGradients: Record<number, string> = {
  1: "from-rose-500/10 to-orange-500/10",
  2: "from-blue-500/10 to-cyan-500/10",
  3: "from-amber-500/10 to-yellow-500/10",
  4: "from-emerald-500/10 to-teal-500/10",
  5: "from-violet-500/10 to-purple-500/10"
}

export function RoutineView({ workoutDays }: RoutineViewProps) {
  const [expandedDay, setExpandedDay] = useState<string | null>(workoutDays[0]?.id || null)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Mi Rutina</h1>
        <p className="text-muted-foreground text-sm mt-1">Tu plan de entrenamiento semanal</p>
      </div>

      {/* Days */}
      <div className="space-y-3">
        {workoutDays.map((day) => {
          const isExpanded = expandedDay === day.id
          
          return (
            <Card 
              key={day.id} 
              className={`border-border overflow-hidden transition-all duration-300 ${
                isExpanded ? 'bg-gradient-to-br ' + dayGradients[day.day_number] : 'bg-card'
              }`}
            >
              {/* Day Header */}
              <button
                onClick={() => setExpandedDay(isExpanded ? null : day.id)}
                className="w-full p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-background/50 border border-border">
                    <span className="text-xl">{dayEmojis[day.day_number]}</span>
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-foreground">{day.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {day.routine_exercises.length} ejercicios
                    </p>
                  </div>
                </div>
                <div className={`p-2 rounded-xl transition-colors ${
                  isExpanded ? 'bg-primary/20' : 'bg-secondary'
                }`}>
                  {isExpanded ? (
                    <ChevronUp className="h-5 w-5 text-primary" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              </button>

              {/* Exercises List */}
              {isExpanded && (
                <CardContent className="pt-0 pb-4 px-4">
                  <div className="space-y-2">
                    {day.routine_exercises.map((re, index) => (
                      <div 
                        key={re.id}
                        className="flex items-center gap-3 rounded-2xl bg-background/50 border border-border/50 p-3"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary text-sm font-bold text-foreground">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <Dumbbell className="h-4 w-4 text-primary flex-shrink-0" />
                            <span className="font-medium text-foreground text-sm truncate">
                              {re.exercise?.name}
                            </span>
                          </div>
                          <Badge 
                            variant="outline"
                            className={`mt-1 text-[10px] ${muscleGroupColors[re.exercise?.muscle_group || ""] || "bg-secondary"}`}
                          >
                            {re.exercise?.muscle_group}
                          </Badge>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-bold text-foreground text-sm">{re.sets}x{re.reps}</p>
                          <p className="text-[10px] text-muted-foreground">series x reps</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
