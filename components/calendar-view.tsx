"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, CalendarDays, Flame, Target } from "lucide-react"
import type { TrainingSession } from "@/lib/types"

interface CalendarProps {
  trainingSessions: TrainingSession[]
}

export function Calendar({ trainingSessions }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)
  const daysInMonth = lastDayOfMonth.getDate()
  const startingDayOfWeek = firstDayOfMonth.getDay()

  const adjustedStartingDay = startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1

  const monthNames = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ]

  const dayNames = ["L", "M", "X", "J", "V", "S", "D"]

  const trainingDaysInMonth = new Set<number>()
  trainingSessions.forEach(session => {
    const sessionDate = new Date(session.started_at)
    if (sessionDate.getFullYear() === year && sessionDate.getMonth() === month && session.ended_at) {
      trainingDaysInMonth.add(sessionDate.getDate())
    }
  })

  const currentYear = new Date().getFullYear()
  const sessionsThisYear = trainingSessions.filter(s => {
    const sessionDate = new Date(s.started_at)
    return sessionDate.getFullYear() === currentYear && s.ended_at
  })

  const uniqueTrainingDaysThisYear = new Set<string>()
  sessionsThisYear.forEach(s => {
    const date = new Date(s.started_at)
    uniqueTrainingDaysThisYear.add(`${date.getMonth()}-${date.getDate()}`)
  })

  const totalDaysThisYear = Math.ceil((Date.now() - new Date(currentYear, 0, 1).getTime()) / (1000 * 60 * 60 * 24))
  const trainingPercentage = totalDaysThisYear > 0 
    ? ((uniqueTrainingDaysThisYear.size / totalDaysThisYear) * 100).toFixed(0)
    : 0

  function previousMonth() {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  function nextMonth() {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  function goToToday() {
    setCurrentDate(new Date())
  }

  const today = new Date()
  const isToday = (day: number) => 
    day === today.getDate() && 
    month === today.getMonth() && 
    year === today.getFullYear()

  const calendarDays: (number | null)[] = []
  
  for (let i = 0; i < adjustedStartingDay; i++) {
    calendarDays.push(null)
  }
  
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day)
  }

  const remainingCells = 42 - calendarDays.length
  for (let i = 0; i < remainingCells; i++) {
    calendarDays.push(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Calendario</h1>
        <p className="text-muted-foreground text-sm mt-1">Tu historial de entrenamiento</p>
      </div>

      {/* Year Stats */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="border-border bg-gradient-to-br from-card to-secondary/20">
          <CardContent className="p-3 text-center">
            <CalendarDays className="h-5 w-5 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{uniqueTrainingDaysThisYear.size}</p>
            <p className="text-[10px] text-muted-foreground">Dias {currentYear}</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-gradient-to-br from-card to-secondary/20">
          <CardContent className="p-3 text-center">
            <Flame className="h-5 w-5 text-orange-500 mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{sessionsThisYear.length}</p>
            <p className="text-[10px] text-muted-foreground">Sesiones</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-gradient-to-br from-card to-secondary/20">
          <CardContent className="p-3 text-center">
            <Target className="h-5 w-5 text-emerald-500 mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{trainingPercentage}%</p>
            <p className="text-[10px] text-muted-foreground">Consistencia</p>
          </CardContent>
        </Card>
      </div>

      {/* Calendar */}
      <Card className="border-border bg-card overflow-hidden">
        <CardContent className="p-4">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-4">
            <Button 
              variant="outline" 
              size="icon" 
              onClick={previousMonth} 
              className="bg-transparent rounded-xl h-9 w-9"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <div className="text-center">
              <p className="font-semibold text-foreground">
                {monthNames[month]} {year}
              </p>
              <button 
                onClick={goToToday}
                className="text-xs text-primary hover:underline"
              >
                Ir a hoy
              </button>
            </div>

            <Button 
              variant="outline" 
              size="icon" 
              onClick={nextMonth} 
              className="bg-transparent rounded-xl h-9 w-9"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map((day) => (
              <div 
                key={day} 
                className="text-center text-xs font-medium text-muted-foreground py-1"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => {
              if (day === null) {
                return <div key={`empty-${index}`} className="aspect-square" />
              }

              const hasTraining = trainingDaysInMonth.has(day)
              const isTodayDate = isToday(day)

              return (
                <div
                  key={day}
                  className={`
                    aspect-square flex items-center justify-center rounded-xl text-sm font-medium transition-all
                    ${hasTraining 
                      ? 'bg-primary text-primary-foreground' 
                      : 'hover:bg-secondary'
                    }
                    ${isTodayDate && !hasTraining 
                      ? 'ring-2 ring-primary ring-offset-1 ring-offset-background' 
                      : ''
                    }
                    ${!hasTraining ? 'text-foreground' : ''}
                  `}
                >
                  {day}
                </div>
              )
            })}
          </div>

          {/* Legend */}
          <div className="mt-4 flex items-center justify-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-3 rounded-md bg-primary" />
              <span className="text-xs text-muted-foreground">Entrenado</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-3 rounded-md ring-2 ring-primary ring-offset-1 ring-offset-background" />
              <span className="text-xs text-muted-foreground">Hoy</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Sessions */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">
          Sesiones en {monthNames[month]}
        </h2>
        
        {trainingDaysInMonth.size === 0 ? (
          <Card className="border-border bg-card">
            <CardContent className="p-6 text-center">
              <CalendarDays className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">
                Sin entrenamientos este mes
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {trainingSessions
              .filter(s => {
                const d = new Date(s.started_at)
                return d.getFullYear() === year && d.getMonth() === month && s.ended_at
              })
              .sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime())
              .slice(0, 5)
              .map((session) => {
                const sessionDate = new Date(session.started_at)
                return (
                  <Card key={session.id} className="border-border bg-card">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20 text-primary font-bold">
                            {sessionDate.getDate()}
                          </div>
                          <div>
                            <p className="font-medium text-foreground text-sm">{session.workout_day?.name}</p>
                            <p className="text-[10px] text-muted-foreground">
                              {sessionDate.toLocaleDateString('es-ES', { weekday: 'long' })}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs text-primary bg-primary/10 px-2 py-1 rounded-full">
                          Completado
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
          </div>
        )}
      </div>
    </div>
  )
}
