"use client";

import { useState } from "react";
import { Assignment, Course } from "@/types/classlink";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Calendar, AlertCircle, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClient } from "../../../supabase/client";
import { useRouter } from "next/navigation";

interface AssignmentTrackerProps {
  initialAssignments: Assignment[];
  courses: Course[];
  userId: string;
}

export default function AssignmentTracker({ initialAssignments, courses, userId }: AssignmentTrackerProps) {
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const router = useRouter();
  const supabase = createClient();

  const [newAssignment, setNewAssignment] = useState({
    title: "",
    description: "",
    course_id: "",
    due_date: "",
    priority: "medium" as "low" | "medium" | "high",
  });

  const handleAdd = async () => {
    if (!newAssignment.title || !newAssignment.due_date) return;

    setAdding(true);
    try {
      const { error } = await supabase.from("assignments").insert({
        user_id: userId,
        title: newAssignment.title,
        description: newAssignment.description || null,
        course_id: newAssignment.course_id || null,
        due_date: new Date(newAssignment.due_date).toISOString(),
        priority: newAssignment.priority,
        status: "todo",
      });

      if (error) throw error;

      setNewAssignment({
        title: "",
        description: "",
        course_id: "",
        due_date: "",
        priority: "medium",
      });
      setIsAddOpen(false);
      router.refresh();
    } catch (error) {
      console.error("Error adding assignment:", error);
    } finally {
      setAdding(false);
    }
  };

  const handleStatusChange = async (assignmentId: string, newStatus: Assignment["status"]) => {
    try {
      const { error } = await supabase
        .from("assignments")
        .update({ status: newStatus })
        .eq("id", assignmentId);

      if (error) throw error;

      setAssignments(
        assignments.map((a) => (a.id === assignmentId ? { ...a, status: newStatus } : a))
      );
    } catch (error) {
      console.error("Error updating assignment:", error);
    }
  };

  const handleDelete = async (assignmentId: string) => {
    try {
      const { error } = await supabase.from("assignments").delete().eq("id", assignmentId);
      if (error) throw error;
      
      setAssignments(assignments.filter((a) => a.id !== assignmentId));
    } catch (error) {
      console.error("Error deleting assignment:", error);
    }
  };

  const getUrgencyColor = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const hoursUntilDue = (due.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    if (hoursUntilDue < 0) return "bg-destructive/10 border-destructive";
    if (hoursUntilDue < 24) return "bg-destructive/10 border-destructive/50";
    if (hoursUntilDue < 48) return "bg-yellow-50 dark:bg-yellow-950 border-yellow-500";
    return "bg-card";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive";
      case "medium":
        return "default";
      case "low":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const todoAssignments = assignments.filter((a) => a.status === "todo");
  const inProgressAssignments = assignments.filter((a) => a.status === "in-progress");
  const completedAssignments = assignments.filter((a) => a.status === "completed");

  const AssignmentCard = ({ assignment }: { assignment: Assignment }) => (
    <div className={`p-4 rounded-lg border ${getUrgencyColor(assignment.due_date)} relative`}>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDelete(assignment.id)}
        className="absolute top-2 right-2 h-6 w-6 p-0"
      >
        <X className="h-3 w-3" />
      </Button>
      <h4 className="font-medium mb-2 pr-6">{assignment.title}</h4>
      {assignment.description && (
        <p className="text-sm text-muted-foreground mb-3">{assignment.description}</p>
      )}
      <div className="flex flex-wrap gap-2 mb-3">
        <Badge variant={getPriorityColor(assignment.priority)}>{assignment.priority}</Badge>
        {assignment.course && (
          <Badge variant="outline" style={{ borderColor: assignment.course.color }}>
            {assignment.course.name}
          </Badge>
        )}
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
        <Calendar className="h-3 w-3" />
        <span>{new Date(assignment.due_date).toLocaleDateString()}</span>
      </div>
      <Select
        value={assignment.status}
        onValueChange={(value) => handleStatusChange(assignment.id, value as Assignment["status"])}
      >
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todo">To Do</SelectItem>
          <SelectItem value="in-progress">In Progress</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "kanban" | "list")}>
          <TabsList>
            <TabsTrigger value="kanban">Kanban</TabsTrigger>
            <TabsTrigger value="list">List</TabsTrigger>
          </TabsList>
        </Tabs>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Assignment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Assignment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={newAssignment.title}
                  onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
                  placeholder="Assignment title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newAssignment.description}
                  onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
                  placeholder="Assignment details..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="course">Course (Optional)</Label>
                <Select
                  value={newAssignment.course_id}
                  onValueChange={(value) => setNewAssignment({ ...newAssignment, course_id: value })}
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
                <Label htmlFor="due_date">Due Date *</Label>
                <Input
                  id="due_date"
                  type="datetime-local"
                  value={newAssignment.due_date}
                  onChange={(e) => setNewAssignment({ ...newAssignment, due_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={newAssignment.priority}
                  onValueChange={(value) =>
                    setNewAssignment({ ...newAssignment, priority: value as "low" | "medium" | "high" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleAdd}
                disabled={adding || !newAssignment.title || !newAssignment.due_date}
                className="w-full"
              >
                {adding ? "Adding..." : "Add Assignment"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {viewMode === "kanban" ? (
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>To Do</span>
                <Badge variant="secondary">{todoAssignments.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {todoAssignments.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">No assignments</p>
              ) : (
                todoAssignments.map((assignment) => (
                  <AssignmentCard key={assignment.id} assignment={assignment} />
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>In Progress</span>
                <Badge variant="secondary">{inProgressAssignments.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {inProgressAssignments.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">No assignments</p>
              ) : (
                inProgressAssignments.map((assignment) => (
                  <AssignmentCard key={assignment.id} assignment={assignment} />
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Completed</span>
                <Badge variant="secondary">{completedAssignments.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {completedAssignments.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">No assignments</p>
              ) : (
                completedAssignments.map((assignment) => (
                  <AssignmentCard key={assignment.id} assignment={assignment} />
                ))
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6">
            {assignments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No assignments yet. Add your first assignment!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {assignments.map((assignment) => (
                  <AssignmentCard key={assignment.id} assignment={assignment} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
