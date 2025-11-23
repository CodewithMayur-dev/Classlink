import DashboardNavbar from "@/components/dashboard-navbar";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { redirect } from "next/navigation";
import { createClient } from "../../../supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Calendar, BookOpen, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Assignment, Schedule, Note } from "@/types/classlink";

export default async function Dashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/sign-in");
  }

  const now = new Date();
  const today = now.getDay();
  const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

  const { data: upcomingAssignments } = await supabase
    .from("assignments")
    .select("*, course:courses(*)")
    .eq("user_id", user.id)
    .gte("due_date", now.toISOString())
    .lte("due_date", threeDaysFromNow.toISOString())
    .order("due_date", { ascending: true })
    .limit(5);

  const { data: todaySchedule } = await supabase
    .from("schedules")
    .select("*, course:courses(*)")
    .eq("user_id", user.id)
    .eq("day_of_week", today)
    .order("start_time", { ascending: true });

  const { data: recentNotes } = await supabase
    .from("notes")
    .select("*, course:courses(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(4);

  const assignments = (upcomingAssignments || []) as Assignment[];
  const schedules = (todaySchedule || []) as Schedule[];
  const notes = (recentNotes || []) as Note[];

  const getUrgencyColor = (dueDate: string) => {
    const due = new Date(dueDate);
    const hoursUntilDue = (due.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    if (hoursUntilDue < 24) return "destructive";
    if (hoursUntilDue < 48) return "default";
    return "secondary";
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <>
      <DashboardNavbar />
      <DashboardSidebar />
      <main className="ml-64 mt-16 min-h-screen bg-background">
        <div className="container mx-auto px-8 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Welcome back!</h1>
            <p className="text-muted-foreground">Here's what's happening with your studies today.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-6">
            <Card className="col-span-full lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  Upcoming Deadlines
                </CardTitle>
              </CardHeader>
              <CardContent>
                {assignments.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">No upcoming deadlines in the next 3 days.</p>
                ) : (
                  <div className="space-y-3">
                    {assignments.map((assignment) => (
                      <div
                        key={assignment.id}
                        className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{assignment.title}</h4>
                            <Badge variant={getUrgencyColor(assignment.due_date)}>
                              {new Date(assignment.due_date).toLocaleDateString()}
                            </Badge>
                          </div>
                          {assignment.course && (
                            <p className="text-sm text-muted-foreground">{assignment.course.name}</p>
                          )}
                        </div>
                        <Badge variant="outline">{assignment.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
                <Link
                  href="/dashboard/assignments"
                  className="text-sm text-primary hover:underline mt-4 inline-block"
                >
                  View all assignments →
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Today's Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                {schedules.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">No classes scheduled for today.</p>
                ) : (
                  <div className="space-y-3">
                    {schedules.map((schedule) => (
                      <div
                        key={schedule.id}
                        className="p-3 rounded-lg border bg-card"
                        style={{ borderLeftWidth: "4px", borderLeftColor: schedule.course?.color || "#3b82f6" }}
                      >
                        <div className="flex items-start justify-between mb-1">
                          <h4 className="font-medium">{schedule.course_name}</h4>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>{formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}</span>
                        </div>
                        {schedule.location && (
                          <p className="text-sm text-muted-foreground mt-1">{schedule.location}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <Link
                  href="/dashboard/schedule"
                  className="text-sm text-primary hover:underline mt-4 inline-block"
                >
                  View full schedule →
                </Link>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Recent Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {notes.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">No notes yet. Start by uploading your first note!</p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {notes.map((note) => (
                    <div
                      key={note.id}
                      className="p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                    >
                      <h4 className="font-medium mb-2 truncate">{note.title}</h4>
                      {note.course && (
                        <Badge variant="secondary" className="mb-2">
                          {note.course.name}
                        </Badge>
                      )}
                      {note.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {note.tags.slice(0, 2).map((tag, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {note.tags.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{note.tags.length - 2}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <Link
                href="/dashboard/notes"
                className="text-sm text-primary hover:underline mt-4 inline-block"
              >
                View all notes →
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
