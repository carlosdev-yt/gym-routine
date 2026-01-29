"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Clock, 
  CheckCircle2, 
  Dumbbell,
  StopCircle,
  Pencil,
  X,
  Check,
  ChevronRight
} from "lucide-react"
import type { 
  TrainingSession as TrainingSessionType, 
  WorkoutDayWithExercises,
  ExerciseLog 
} from "@/lib/types"

interface TrainingSessionProps {
  session: TrainingSessionType
  workoutDay: WorkoutDayWithExercises
  onEndSession: () => void
  userId: string
}

interface ExerciseWeight {
  routineExerciseId: string
  weight: number
  saved: boolean
  editing: boolean
}

export function TrainingSession({ 
  session, 
  workoutDay, 
  onEndSession,
  userId
}: TrainingSessionProps) {
  const [elapsedTime, setElapsedTime] = useState(0)
  const [exerciseWeights, setExerciseWeights] = useState<ExerciseWeight[]>([])
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState(false)
  const [showFinishConfirm, setShowFinishConfirm] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    const startTime = new Date(session.started_at).getTime()
    const now = Date.now()
    setElapsedTime(Math.floor((now - startTime) / 1000))

    const interval = setInterval(() => {
      const now = Date.now()
      setElapsedTime(Math.floor((now - startTime) / 1000))
    }, 1000)

    return () => clearInterval(interval)
  }, [session.started_at])

  const fetchExistingData = useCallback(async () => {
    // First, get saved weights for this user
    const { data: savedWeights } = await supabase
      .from("user_exercise_weights")
      .select("*")
      .eq("user_id", userId)
    
    const savedWeightsMap = new Map<string, number>()
    if (savedWeights) {
      savedWeights.forEach((sw: { routine_exercise_id: string; weight_kg: number }) => {
        savedWeightsMap.set(sw.routine_exercise_id, sw.weight_kg)
      })
    }

    // Then check if there are existing logs for this session
    const { data: sessionLogs } = await supabase
      .from("exercise_logs")
      .select("*")
      .eq("training_session_id", session.id)

    if (sessionLogs && sessionLogs.length > 0) {
      const weightMap = new Map<string, number>()
      const completedSet = new Set<string>()
      
      sessionLogs.forEach((log: ExerciseLog) => {
        weightMap.set(log.routine_exercise_id, log.weight_kg)
        completedSet.add(log.routine_exercise_id)
      })

      setExerciseWeights(
        workoutDay.routine_exercises.map(re => ({
          routineExerciseId: re.id,
          weight: weightMap.get(re.id) || savedWeightsMap.get(re.id) || 0,
          saved: weightMap.has(re.id),
          editing: false
        }))
      )
      setCompletedExercises(completedSet)
    } else {
      // No session logs, pre-fill with saved weights
      setExerciseWeights(
        workoutDay.routine_exercises.map(re => ({
          routineExerciseId: re.id,
          weight: savedWeightsMap.get(re.id) || 0,
          saved: false,
          editing: false
        }))
      )
    }
  }, [session.id, supabase, workoutDay.routine_exercises, userId])

  useEffect(() => {
    fetchExistingData()
  }, [fetchExistingData])

  function formatTime(seconds: number) {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  function updateWeight(routineExerciseId: string, weight: number) {
    setExerciseWeights(prev => prev.map(ew => {
      if (ew.routineExerciseId === routineExerciseId) {
        return { ...ew, weight, saved: false }
      }
      return ew
    }))
  }

  function toggleEditing(routineExerciseId: string) {
    setExerciseWeights(prev => prev.map(ew => {
      if (ew.routineExerciseId === routineExerciseId) {
        return { ...ew, editing: !ew.editing }
      }
      return ew
    }))
  }

  async function saveExercise(routineExerciseId: string) {
    const exerciseWeight = exerciseWeights.find(ew => ew.routineExerciseId === routineExerciseId)
    if (!exerciseWeight) return

    const routineExercise = workoutDay.routine_exercises.find(re => re.id === routineExerciseId)
    if (!routineExercise) return

    setSaving(true)

    // Delete existing logs for this exercise in this session
    await supabase
      .from("exercise_logs")
      .delete()
      .eq("training_session_id", session.id)
      .eq("routine_exercise_id", routineExerciseId)

    // Insert one log per set with the same weight
    const logs = []
    for (let i = 1; i <= routineExercise.sets; i++) {
      logs.push({
        training_session_id: session.id,
        routine_exercise_id: routineExerciseId,
        set_number: i,
        weight_kg: exerciseWeight.weight,
        reps_completed: parseInt(routineExercise.reps) || 0
      })
    }

    await supabase.from("exercise_logs").insert(logs)

    // Save/update user's weight for this exercise
    const { data: existingWeight } = await supabase
      .from("user_exercise_weights")
      .select("*")
      .eq("user_id", userId)
      .eq("routine_exercise_id", routineExerciseId)
      .single()

    if (existingWeight) {
      await supabase
        .from("user_exercise_weights")
        .update({ weight_kg: exerciseWeight.weight, updated_at: new Date().toISOString() })
        .eq("id", existingWeight.id)
    } else {
      await supabase
        .from("user_exercise_weights")
        .insert({
          user_id: userId,
          routine_exercise_id: routineExerciseId,
          weight_kg: exerciseWeight.weight
        })
    }

    setExerciseWeights(prev => prev.map(ew => {
      if (ew.routineExerciseId === routineExerciseId) {
        return { ...ew, saved: true, editing: false }
      }
      return ew
    }))

    setCompletedExercises(prev => new Set([...prev, routineExerciseId]))
    setSaving(false)
  }

  const completedCount = completedExercises.size
  const totalExercises = workoutDay.routine_exercises.length
  const progress = totalExercises > 0 ? (completedCount / totalExercises) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 p-5">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-primary font-medium mb-1">SESION ACTIVA</p>
              <h1 className="text-xl font-bold text-foreground">{workoutDay.name}</h1>
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-background/50 px-4 py-2 border border-border">
              <Clock className="h-4 w-4 text-primary" />
              <span className="text-lg font-mono font-bold text-foreground">{formatTime(elapsedTime)}</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Progreso</span>
              <span className="text-primary font-medium">{completedCount}/{totalExercises} ejercicios</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-background/50 border border-border">
              <div 
                className="h-full bg-gradient-to-r from-primary to-emerald-500 transition-all duration-500 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Exercises */}
      <div className="space-y-3">
        {workoutDay.routine_exercises.map((re, index) => {
          const exerciseWeight = exerciseWeights.find(ew => ew.routineExerciseId === re.id)
          const isCompleted = completedExercises.has(re.id)
          const isEditing = exerciseWeight?.editing || false
          const hasSavedWeight = (exerciseWeight?.weight || 0) > 0
          
          return (
            <Card 
              key={re.id} 
              className={`border overflow-hidden transition-all duration-300 ${
                isCompleted 
                  ? 'bg-gradient-to-r from-primary/10 to-emerald-500/10 border-primary/30' 
                  : 'bg-card border-border'
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  {/* Number Badge */}
                  <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${
                    isCompleted 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-secondary text-foreground'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <span className="font-bold">{index + 1}</span>
                    )}
                  </div>

                  {/* Exercise Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Dumbbell className="h-4 w-4 text-primary flex-shrink-0" />
                      <span className="font-semibold text-foreground text-sm truncate">
                        {re.exercise?.name}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge 
                        variant="outline"
                        className="text-[10px] bg-secondary/50 border-border"
                      >
                        {re.exercise?.muscle_group}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {re.sets} series x {re.reps} reps
                      </span>
                    </div>

                    {/* Weight Input */}
                    <div className="mt-3 flex items-center gap-2">
                      {isCompleted && !isEditing ? (
                        <div className="flex items-center gap-2 flex-1">
                          <div className="flex items-center gap-2 rounded-xl bg-background/50 border border-border px-3 py-2">
                            <span className="text-lg font-bold text-foreground">
                              {exerciseWeight?.weight || 0}
                            </span>
                            <span className="text-sm text-muted-foreground">kg</span>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleEditing(re.id)}
                            className="rounded-xl bg-transparent h-10"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 flex-1">
                          <div className="relative flex-1">
                            <Input
                              type="number"
                              placeholder={hasSavedWeight ? String(exerciseWeight?.weight) : "0"}
                              value={exerciseWeight?.weight || ''}
                              onChange={(e) => updateWeight(re.id, parseFloat(e.target.value) || 0)}
                              className="pr-10 bg-background text-foreground rounded-xl h-10 text-lg font-bold"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                              kg
                            </span>
                          </div>
                          
                          {isEditing ? (
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => toggleEditing(re.id)}
                                className="rounded-xl bg-transparent h-10 w-10 p-0"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => saveExercise(re.id)}
                                disabled={saving || !exerciseWeight?.weight}
                                className="rounded-xl bg-primary h-10 w-10 p-0"
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => saveExercise(re.id)}
                              disabled={saving || !exerciseWeight?.weight}
                              className="rounded-xl bg-primary h-10 gap-1"
                            >
                              <Check className="h-4 w-4" />
                              <span className="text-xs">Guardar</span>
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Finish Button */}
      <div className="sticky bottom-20 pt-4">
        {!showFinishConfirm ? (
          <Button 
            onClick={() => setShowFinishConfirm(true)}
            className="w-full h-14 rounded-2xl bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-semibold text-base shadow-lg shadow-red-500/25"
          >
            <StopCircle className="h-5 w-5 mr-2" />
            Finalizar Sesion
            <ChevronRight className="h-5 w-5 ml-auto" />
          </Button>
        ) : (
          <div className="space-y-2 p-4 rounded-2xl bg-card border border-border">
            <p className="text-center text-foreground font-medium">
              Seguro que quieres finalizar?
            </p>
            <p className="text-center text-sm text-muted-foreground mb-3">
              {completedCount}/{totalExercises} ejercicios completados
            </p>
            <div className="flex gap-2">
              <Button 
                onClick={() => setShowFinishConfirm(false)}
                variant="outline"
                className="flex-1 h-12 rounded-xl bg-transparent"
              >
                Cancelar
              </Button>
              <Button 
                onClick={onEndSession}
                className="flex-1 h-12 rounded-xl bg-primary"
              >
                Si, Finalizar
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
