"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TrendingUp, TrendingDown, Minus, BarChart3, Dumbbell } from "lucide-react"
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from "recharts"
import type { ExerciseProgress, Exercise } from "@/lib/types"

interface StatisticsProps {
  userId: string
}

export function Statistics({ userId }: StatisticsProps) {
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [selectedExercise, setSelectedExercise] = useState<string>("")
  const [progressData, setProgressData] = useState<ExerciseProgress | null>(null)
  const [allProgress, setAllProgress] = useState<ExerciseProgress[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    fetchExercises()
    fetchAllProgress()
  }, [userId])

  useEffect(() => {
    if (selectedExercise) {
      fetchProgressForExercise(selectedExercise)
    }
  }, [selectedExercise, userId])

  async function fetchExercises() {
    const { data } = await supabase
      .from("exercises")
      .select("*")
      .order("name")

    if (data) {
      setExercises(data)
      if (data.length > 0) {
        setSelectedExercise(data[0].id)
      }
    }
    setLoading(false)
  }

  async function fetchAllProgress() {
    const { data } = await supabase
      .from("exercise_logs")
      .select(`
        *,
        routine_exercise:routine_exercises (
          *,
          exercise:exercises (*)
        ),
        training_session:training_sessions!inner (started_at, user_id)
      `)
      .eq("training_session.user_id", userId)
      .order("created_at")

    if (data) {
      const exerciseMap = new Map<string, { name: string, muscle_group: string, logs: { date: string, weight: number }[] }>()

      data.forEach((log: { routine_exercise?: { exercise?: { id: string, name: string, muscle_group: string } }, training_session?: { started_at: string }, weight_kg: number }) => {
        const exercise = log.routine_exercise?.exercise
        if (!exercise) return

        if (!exerciseMap.has(exercise.id)) {
          exerciseMap.set(exercise.id, {
            name: exercise.name,
            muscle_group: exercise.muscle_group,
            logs: []
          })
        }

        exerciseMap.get(exercise.id)!.logs.push({
          date: log.training_session?.started_at || '',
          weight: log.weight_kg
        })
      })

      const progressList: ExerciseProgress[] = []
      exerciseMap.forEach((value) => {
        if (value.logs.length < 1) return

        const dateMaxWeight = new Map<string, number>()
        value.logs.forEach(l => {
          const dateKey = new Date(l.date).toLocaleDateString('es-ES')
          const current = dateMaxWeight.get(dateKey) || 0
          if (l.weight > current) {
            dateMaxWeight.set(dateKey, l.weight)
          }
        })

        const sortedData = Array.from(dateMaxWeight.entries())
          .map(([date, weight]) => ({ date, weight }))
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

        if (sortedData.length === 0) return

        const initial = sortedData[0].weight
        const current = sortedData[sortedData.length - 1].weight
        const improvement = initial > 0 ? ((current - initial) / initial) * 100 : 0

        progressList.push({
          exercise_name: value.name,
          muscle_group: value.muscle_group,
          data: sortedData,
          initial_weight: initial,
          current_weight: current,
          improvement
        })
      })

      setAllProgress(progressList)
    }
  }

  async function fetchProgressForExercise(exerciseId: string) {
    const { data } = await supabase
      .from("exercise_logs")
      .select(`
        *,
        routine_exercise:routine_exercises!inner (
          exercise_id,
          exercise:exercises (*)
        ),
        training_session:training_sessions!inner (started_at, user_id)
      `)
      .eq("routine_exercise.exercise_id", exerciseId)
      .eq("training_session.user_id", userId)
      .order("created_at")

    if (data && data.length > 0) {
      const exercise = data[0].routine_exercise?.exercise

      const dateMaxWeight = new Map<string, number>()
      data.forEach((log: { training_session?: { started_at: string }, weight_kg: number }) => {
        const dateKey = new Date(log.training_session?.started_at || '').toLocaleDateString('es-ES')
        const current = dateMaxWeight.get(dateKey) || 0
        if (log.weight_kg > current) {
          dateMaxWeight.set(dateKey, log.weight_kg)
        }
      })

      const sortedData = Array.from(dateMaxWeight.entries())
        .map(([date, weight]) => ({ date, weight }))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

      if (sortedData.length > 0) {
        const initial = sortedData[0].weight
        const current = sortedData[sortedData.length - 1].weight
        const improvement = initial > 0 ? ((current - initial) / initial) * 100 : 0

        setProgressData({
          exercise_name: exercise?.name || '',
          muscle_group: exercise?.muscle_group || '',
          data: sortedData,
          initial_weight: initial,
          current_weight: current,
          improvement
        })
      } else {
        setProgressData(null)
      }
    } else {
      setProgressData(null)
    }
  }

  function getImprovementIcon(improvement: number) {
    if (improvement > 0) return <TrendingUp className="h-4 w-4 text-primary" />
    if (improvement < 0) return <TrendingDown className="h-4 w-4 text-red-500" />
    return <Minus className="h-4 w-4 text-muted-foreground" />
  }

  function getImprovementColor(improvement: number) {
    if (improvement > 0) return "text-primary"
    if (improvement < 0) return "text-red-500"
    return "text-muted-foreground"
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Estadisticas</h1>
        <p className="text-muted-foreground text-sm mt-1">Analiza tu progreso y evolucion</p>
      </div>

      {/* Exercise Selector */}
      <Card className="border-border bg-gradient-to-br from-card to-secondary/20">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/20">
              <BarChart3 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Progreso por Ejercicio</p>
              <p className="text-xs text-muted-foreground">Selecciona un ejercicio</p>
            </div>
          </div>

          <Select value={selectedExercise} onValueChange={setSelectedExercise}>
            <SelectTrigger className="w-full bg-background text-foreground rounded-xl">
              <SelectValue placeholder="Selecciona un ejercicio" />
            </SelectTrigger>
            <SelectContent>
              {exercises.map((exercise) => (
                <SelectItem key={exercise.id} value={exercise.id}>
                  {exercise.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {progressData ? (
            <div className="space-y-4">
              {/* Stats */}
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-background/50 border border-border p-3 text-center">
                  <p className="text-[10px] text-muted-foreground uppercase">Inicial</p>
                  <p className="text-lg font-bold text-foreground">{progressData.initial_weight}kg</p>
                </div>
                <div className="rounded-xl bg-background/50 border border-border p-3 text-center">
                  <p className="text-[10px] text-muted-foreground uppercase">Actual</p>
                  <p className="text-lg font-bold text-foreground">{progressData.current_weight}kg</p>
                </div>
                <div className="rounded-xl bg-primary/10 border border-primary/30 p-3 text-center">
                  <p className="text-[10px] text-muted-foreground uppercase">Mejora</p>
                  <p className={`text-lg font-bold ${getImprovementColor(progressData.improvement)}`}>
                    {progressData.improvement > 0 ? '+' : ''}{progressData.improvement.toFixed(0)}%
                  </p>
                </div>
              </div>

              {/* Chart */}
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={progressData.data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="date" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={10}
                      tickLine={false}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={10}
                      tickFormatter={(value) => `${value}`}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '12px',
                        color: 'hsl(var(--foreground))'
                      }}
                      formatter={(value: number) => [`${value} kg`, 'Peso']}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="weight" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0, r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-border">
              <p className="text-muted-foreground text-sm">Sin datos de progreso</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* All Progress */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Resumen de Progreso</h2>
        
        {allProgress.length === 0 ? (
          <Card className="border-border bg-card">
            <CardContent className="p-6 text-center">
              <Dumbbell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">
                Comienza a entrenar para ver tu progreso
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {allProgress.map((progress) => (
              <Card 
                key={progress.exercise_name}
                className="border-border bg-card overflow-hidden"
              >
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl ${
                        progress.improvement > 0 ? 'bg-primary/20' : progress.improvement < 0 ? 'bg-red-500/20' : 'bg-secondary'
                      }`}>
                        {getImprovementIcon(progress.improvement)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-foreground text-sm truncate">{progress.exercise_name}</p>
                        <p className="text-[10px] text-muted-foreground">{progress.muscle_group}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      <p className="text-xs text-muted-foreground">
                        {progress.initial_weight} → {progress.current_weight}kg
                      </p>
                      <p className={`text-sm font-bold ${getImprovementColor(progress.improvement)}`}>
                        {progress.improvement > 0 ? '+' : ''}{progress.improvement.toFixed(0)}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
