"use client";

import { useState } from "react";
import { Schedule, Course } from "@/types/classlink";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Clock, MapPin, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createClient } from "../../../supabase/client";
import { useRouter } from "next/navigation";

interface ScheduleViewProps {
  initialSchedules: Schedule[];
  courses: Course[];
  userId: string;
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function ScheduleView({ initialSchedules, courses, userId }: ScheduleViewProps) {
  const [schedules, setSchedules] = useState<Schedule[]>(initialSchedules);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const [newSchedule, setNewSchedule] = useState({
    course_id: "",
    course_name: "",
    location: "",
    day_of_week: "1",
    start_time: "",
    end_time: "",
  });

  const handleAdd = async () => {
    if (!newSchedule.course_name || !newSchedule.start_time || !newSchedule.end_time) return;

    setAdding(true);
    try {
      const { error } = await supabase.from("schedules").insert({
        user_id: userId,
        course_id: newSchedule.course_id || null,
        course_name: newSchedule.course_name,
        location: newSchedule.location || null,
        day_of_week: parseInt(newSchedule.day_of_week),
        start_time: newSchedule.start_time,
        end_time: newSchedule.end_time,
      });

      if (error) throw error;

      setNewSchedule({
        course_id: "",
        course_name: "",
        location: "",
        day_of_week: "1",
        start_time: "",
        end_time: "",
      });
      setIsAddOpen(false);
      router.refresh();
    } catch (error) {
      console.error("Error adding schedule:", error);
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (scheduleId: string) => {
    try {
      const { error } = await supabase.from("schedules").delete().eq("id", scheduleId);
      if (error) throw error;
      
      setSchedules(schedules.filter((schedule) => schedule.id !== scheduleId));
    } catch (error) {
      console.error("Error deleting schedule:", error);
    }
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const schedulesByDay = DAYS.map((day, index) => ({
    day,
    dayIndex: index,
    classes: schedules.filter((s) => s.day_of_week === index),
  }));

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Class to Schedule</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="course">Course (Optional)</Label>
                <Select
                  value={newSchedule.course_id}
                  onValueChange={(value) => {
                    const course = courses.find((c) => c.id === value);
                    setNewSchedule({
                      ...newSchedule,
                      course_id: value,
                      course_name: course?.name || "",
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="course_name">Course Name *</Label>
                <Input
                  id="course_name"
                  value={newSchedule.course_name}
                  onChange={(e) => setNewSchedule({ ...newSchedule, course_name: e.target.value })}
                  placeholder="e.g., Computer Science 101"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={newSchedule.location}
                  onChange={(e) => setNewSchedule({ ...newSchedule, location: e.target.value })}
                  placeholder="e.g., Room 204, Building A"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="day">Day of Week *</Label>
                <Select
                  value={newSchedule.day_of_week}
                  onValueChange={(value) => setNewSchedule({ ...newSchedule, day_of_week: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DAYS.map((day, index) => (
                      <SelectItem key={index} value={index.toString()}>
                        {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start_time">Start Time *</Label>
                  <Input
                    id="start_time"
                    type="time"
                    value={newSchedule.start_time}
                    onChange={(e) => setNewSchedule({ ...newSchedule, start_time: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end_time">End Time *</Label>
                  <Input
                    id="end_time"
                    type="time"
                    value={newSchedule.end_time}
                    onChange={(e) => setNewSchedule({ ...newSchedule, end_time: e.target.value })}
                  />
                </div>
              </div>
              <Button
                onClick={handleAdd}
                disabled={adding || !newSchedule.course_name || !newSchedule.start_time || !newSchedule.end_time}
                className="w-full"
              >
                {adding ? "Adding..." : "Add Class"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {schedulesByDay.map(({ day, dayIndex, classes }) => (
          <Card key={dayIndex}>
            <CardHeader>
              <CardTitle className="text-lg">{day}</CardTitle>
            </CardHeader>
            <CardContent>
              {classes.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">No classes scheduled</p>
              ) : (
                <div className="space-y-3">
                  {classes.map((schedule) => (
                    <div
                      key={schedule.id}
                      className="p-3 rounded-lg border bg-card relative"
                      style={{
                        borderLeftWidth: "4px",
                        borderLeftColor: schedule.course?.color || "#3b82f6",
                      }}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(schedule.id)}
                        className="absolute top-1 right-1 h-6 w-6 p-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                      <h4 className="font-medium mb-2 pr-6">{schedule.course_name}</h4>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <Clock className="h-3 w-3" />
                        <span>
                          {formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}
                        </span>
                      </div>
                      {schedule.location && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span>{schedule.location}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
