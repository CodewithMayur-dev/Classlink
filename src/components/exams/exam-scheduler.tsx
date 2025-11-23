"use client";

import { useState, useEffect } from "react";
import { Exam, Course } from "@/types/classlink";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Calendar as CalendarIcon, Clock, MapPin, X, AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { createClient } from "../../../supabase/client";
import { useRouter } from "next/navigation";

interface ExamSchedulerProps {
  initialExams: Exam[];
  courses: Course[];
  userId: string;
}

export default function ExamScheduler({ initialExams, courses, userId }: ExamSchedulerProps) {
  const [exams, setExams] = useState<Exam[]>(initialExams);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const router = useRouter();
  const supabase = createClient();

  const [newExam, setNewExam] = useState({
    title: "",
    course_id: "",
    exam_date: "",
    exam_time: "",
    location: "",
    duration: "",
  });

  const handleAdd = async () => {
    if (!newExam.title || !newExam.exam_date || !newExam.exam_time) return;

    const examDateTime = new Date(`${newExam.exam_date}T${newExam.exam_time}`);
    
    const conflicts = exams.filter((exam) => {
      const existingDate = new Date(exam.exam_date);
      const timeDiff = Math.abs(existingDate.getTime() - examDateTime.getTime());
      return timeDiff < 2 * 60 * 60 * 1000;
    });

    if (conflicts.length > 0) {
      const proceed = confirm(
        `Warning: This exam conflicts with ${conflicts[0].title}. Do you want to continue?`
      );
      if (!proceed) return;
    }

    setAdding(true);
    try {
      const { error } = await supabase.from("exams").insert({
        user_id: userId,
        title: newExam.title,
        course_id: newExam.course_id || null,
        exam_date: examDateTime.toISOString(),
        location: newExam.location || null,
        duration: newExam.duration ? parseInt(newExam.duration) : null,
      });

      if (error) throw error;

      setNewExam({
        title: "",
        course_id: "",
        exam_date: "",
        exam_time: "",
        location: "",
        duration: "",
      });
      setIsAddOpen(false);
      router.refresh();
    } catch (error) {
      console.error("Error adding exam:", error);
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (examId: string) => {
    try {
      const { error } = await supabase.from("exams").delete().eq("id", examId);
      if (error) throw error;
      
      setExams(exams.filter((exam) => exam.id !== examId));
    } catch (error) {
      console.error("Error deleting exam:", error);
    }
  };

  const getCountdown = (examDate: string) => {
    const now = new Date();
    const exam = new Date(examDate);
    const diff = exam.getTime() - now.getTime();
    
    if (diff < 0) return "Past";
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    return `${hours}h`;
  };

  const getExamsForDate = (date: Date) => {
    return exams.filter((exam) => {
      const examDate = new Date(exam.exam_date);
      return (
        examDate.getDate() === date.getDate() &&
        examDate.getMonth() === date.getMonth() &&
        examDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const selectedDateExams = selectedDate ? getExamsForDate(selectedDate) : [];
  const upcomingExams = exams
    .filter((exam) => new Date(exam.exam_date) >= new Date())
    .sort((a, b) => new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime())
    .slice(0, 5);

  const examDates = exams.map((exam) => new Date(exam.exam_date));

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Exam
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Exam</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Exam Title *</Label>
                <Input
                  id="title"
                  value={newExam.title}
                  onChange={(e) => setNewExam({ ...newExam, title: e.target.value })}
                  placeholder="e.g., Midterm Exam"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="course">Course (Optional)</Label>
                <Select
                  value={newExam.course_id}
                  onValueChange={(value) => setNewExam({ ...newExam, course_id: value })}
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="exam_date">Date *</Label>
                  <Input
                    id="exam_date"
                    type="date"
                    value={newExam.exam_date}
                    onChange={(e) => setNewExam({ ...newExam, exam_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exam_time">Time *</Label>
                  <Input
                    id="exam_time"
                    type="time"
                    value={newExam.exam_time}
                    onChange={(e) => setNewExam({ ...newExam, exam_time: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={newExam.location}
                  onChange={(e) => setNewExam({ ...newExam, location: e.target.value })}
                  placeholder="e.g., Main Hall"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={newExam.duration}
                  onChange={(e) => setNewExam({ ...newExam, duration: e.target.value })}
                  placeholder="e.g., 120"
                />
              </div>
              <Button
                onClick={handleAdd}
                disabled={adding || !newExam.title || !newExam.exam_date || !newExam.exam_time}
                className="w-full"
              >
                {adding ? "Adding..." : "Add Exam"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Exam Calendar</CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md border w-full"
              modifiers={{
                exam: examDates,
              }}
              modifiersStyles={{
                exam: {
                  fontWeight: "bold",
                  textDecoration: "underline",
                },
              }}
            />
            {selectedDate && selectedDateExams.length > 0 && (
              <div className="mt-6 space-y-3">
                <h3 className="font-semibold">
                  Exams on {selectedDate.toLocaleDateString()}
                </h3>
                {selectedDateExams.map((exam) => (
                  <div
                    key={exam.id}
                    className="p-4 rounded-lg border bg-card relative"
                    style={{
                      borderLeftWidth: "4px",
                      borderLeftColor: exam.course?.color || "#3b82f6",
                    }}
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(exam.id)}
                      className="absolute top-2 right-2 h-6 w-6 p-0"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                    <h4 className="font-medium mb-2 pr-6">{exam.title}</h4>
                    {exam.course && (
                      <Badge variant="secondary" className="mb-2">
                        {exam.course.name}
                      </Badge>
                    )}
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3" />
                        <span>{new Date(exam.exam_date).toLocaleTimeString()}</span>
                      </div>
                      {exam.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3" />
                          <span>{exam.location}</span>
                        </div>
                      )}
                      {exam.duration && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-3 w-3" />
                          <span>{exam.duration} minutes</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Exams</CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingExams.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">No upcoming exams scheduled.</p>
            ) : (
              <div className="space-y-3">
                {upcomingExams.map((exam) => (
                  <div
                    key={exam.id}
                    className="p-3 rounded-lg border bg-card"
                    style={{
                      borderLeftWidth: "4px",
                      borderLeftColor: exam.course?.color || "#3b82f6",
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium">{exam.title}</h4>
                      <Badge variant="outline">{getCountdown(exam.exam_date)}</Badge>
                    </div>
                    {exam.course && (
                      <Badge variant="secondary" className="mb-2 text-xs">
                        {exam.course.name}
                      </Badge>
                    )}
                    <div className="text-sm text-muted-foreground">
                      {new Date(exam.exam_date).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
