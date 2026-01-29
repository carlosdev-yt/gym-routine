"use client"

import { useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Play, 
  Flame, 
  Trophy,
  Calendar,
  Lock,
  CheckCircle2,
  Sparkles,
  Target
} from "lucide-react"
import type { WorkoutDayWithExercises, TrainingSession } from "@/lib/types"

interface DashboardProps {
  workoutDays: WorkoutDayWithExercises[]
  trainingSessions: TrainingSession[]
  onStartSession: (day: WorkoutDayWithExercises) => void
  isDayLocked: (dayId: string) => boolean
  isDayCompleted: (dayId: string) => boolean
  allDaysCompletedInCycle: boolean
  userName: string
}

const dayEmojis: Record<number, string> = {
  1: "💪",
  2: "🏋️",
  3: "🔥",
  4: "🦵",
  5: "⚡"
}

const dayColors: Record<number, string> = {
  1: "from-rose-500/20 to-orange-500/20 border-rose-500/30",
  2: "from-blue-500/20 to-cyan-500/20 border-blue-500/30",
  3: "from-amber-500/20 to-yellow-500/20 border-amber-500/30",
  4: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30",
  5: "from-violet-500/20 to-purple-500/20 border-violet-500/30"
}

export function Dashboard({ 
  workoutDays, 
  trainingSessions, 
  onStartSession,
  isDayLocked,
  isDayCompleted,
  allDaysCompletedInCycle,
  userName
}: DashboardProps) {
  const stats = useMemo(() => {
    const now = new Date()
    const thisMonth = trainingSessions.filter(s => {
      const d = new Date(s.started_at)
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })

    const thisWeek = trainingSessions.filter(s => {
      const d = new Date(s.started_at)
      const startOfWeek = new Date(now)
      startOfWeek.setDate(now.getDate() - now.getDay())
      startOfWeek.setHours(0, 0, 0, 0)
      return d >= startOfWeek
    })

    let streak = 0
    const sortedSessions = [...trainingSessions]
      .filter(s => s.ended_at)
      .sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime())
    
    if (sortedSessions.length > 0) {
      const uniqueDays = new Set<string>()
      sortedSessions.forEach(s => {
        uniqueDays.add(new Date(s.started_at).toDateString())
      })
      
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      let checkDate = new Date(today)
      const sortedDates = Array.from(uniqueDays)
        .map(d => new Date(d))
        .sort((a, b) => b.getTime() - a.getTime())
      
      for (const date of sortedDates) {
        date.setHours(0, 0, 0, 0)
        if (date.getTime() === checkDate.getTime() || 
            date.getTime() === checkDate.getTime() - 86400000) {
          streak++
          checkDate = date
        } else {
          break
        }
      }
    }

    return {
      total: trainingSessions.filter(s => s.ended_at).length,
      thisMonth: thisMonth.filter(s => s.ended_at).length,
      thisWeek: thisWeek.filter(s => s.ended_at).length,
      streak
    }
  }, [trainingSessions])

  const completedToday = workoutDays.filter(d => isDayCompleted(d.id)).length
  const firstName = userName.split(' ')[0]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 p-6">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-primary">Hola, {firstName}!</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-1">
            A entrenar hoy! 💪
          </h1>
          <p className="text-muted-foreground text-sm">
            {completedToday === 0 
              ? "Selecciona tu dia de entrenamiento" 
              : completedToday === 5
                ? "Increible! Completaste todos los dias"
                : `${completedToday}/5 dias completados hoy`}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="border-border bg-gradient-to-br from-card to-secondary/20 overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/20">
                <Trophy className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total sesiones</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-gradient-to-br from-card to-secondary/20 overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/20">
                <Flame className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.streak}</p>
                <p className="text-xs text-muted-foreground">Dias racha</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-gradient-to-br from-card to-secondary/20 overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-500/20">
                <Calendar className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.thisMonth}</p>
                <p className="text-xs text-muted-foreground">Este mes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-gradient-to-br from-card to-secondary/20 overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/20">
                <Target className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.thisWeek}</p>
                <p className="text-xs text-muted-foreground">Esta semana</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cycle Completion Message */}
      {allDaysCompletedInCycle && (
        <div className="rounded-2xl bg-gradient-to-r from-primary/20 to-emerald-500/20 border border-primary/30 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/30">
              <span className="text-2xl">🎉</span>
            </div>
            <div>
              <p className="font-semibold text-foreground">Ciclo Completado!</p>
              <p className="text-sm text-muted-foreground">
                Todos los dias se desbloquearan manana
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Training Days */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Dias de Entrenamiento</h2>
          <span className="text-xs text-muted-foreground">{completedToday}/5 hoy</span>
        </div>

        <div className="space-y-3">
          {workoutDays.map((day) => {
            const isLocked = isDayLocked(day.id)
            const isCompleted = isDayCompleted(day.id)
            const exerciseCount = day.routine_exercises.length
            
            return (
              <Card 
                key={day.id}
                className={`relative overflow-hidden border transition-all duration-300 ${
                  isCompleted 
                    ? "bg-gradient-to-r from-primary/10 to-emerald-500/10 border-primary/30"
                    : isLocked
                      ? "bg-secondary/30 border-border opacity-60"
                      : `bg-gradient-to-r ${dayColors[day.day_number]} hover:scale-[1.02] active:scale-[0.98]`
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                        isCompleted 
                          ? "bg-primary/20" 
                          : isLocked 
                            ? "bg-secondary" 
                            : "bg-background/50"
                      }`}>
                        {isCompleted ? (
                          <CheckCircle2 className="h-7 w-7 text-primary" />
                        ) : isLocked ? (
                          <Lock className="h-6 w-6 text-muted-foreground" />
                        ) : (
                          <span className="text-2xl">{dayEmojis[day.day_number]}</span>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{day.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {exerciseCount} ejercicios
                        </p>
                      </div>
                    </div>
                    
                    {!isCompleted && !isLocked && (
                      <Button 
                        onClick={() => onStartSession(day)}
                        size="sm"
                        className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25"
                      >
                        <Play className="h-4 w-4 mr-1" />
                        Iniciar
                      </Button>
                    )}
                    
                    {isCompleted && (
                      <div className="flex items-center gap-1 rounded-full bg-primary/20 px-3 py-1.5">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        <span className="text-xs font-medium text-primary">Completado</span>
                      </div>
                    )}
                    
                    {isLocked && !isCompleted && (
                      <div className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5">
                        <Lock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Bloqueado</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
