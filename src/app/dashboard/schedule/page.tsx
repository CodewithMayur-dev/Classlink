import DashboardNavbar from "@/components/dashboard-navbar";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { redirect } from "next/navigation";
import { createClient } from "../../../../supabase/server";
import ScheduleView from "@/components/schedule/schedule-view";

export default async function SchedulePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/sign-in");
  }

  const { data: schedules } = await supabase
    .from("schedules")
    .select("*, course:courses(*)")
    .eq("user_id", user.id)
    .order("day_of_week", { ascending: true })
    .order("start_time", { ascending: true });

  const { data: courses } = await supabase
    .from("courses")
    .select("*")
    .eq("user_id", user.id)
    .order("name", { ascending: true });

  return (
    <>
      <DashboardNavbar />
      <DashboardSidebar />
      <main className="ml-64 mt-16 min-h-screen bg-background">
        <div className="container mx-auto px-8 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Weekly Schedule</h1>
            <p className="text-muted-foreground">View and manage your class schedule.</p>
          </div>
          <ScheduleView initialSchedules={schedules || []} courses={courses || []} userId={user.id} />
        </div>
      </main>
    </>
  );
}
