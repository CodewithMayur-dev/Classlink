import DashboardNavbar from "@/components/dashboard-navbar";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { redirect } from "next/navigation";
import { createClient } from "../../../../supabase/server";
import AssignmentTracker from "@/components/assignments/assignment-tracker";

export default async function AssignmentsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/sign-in");
  }

  const { data: assignments } = await supabase
    .from("assignments")
    .select("*, course:courses(*)")
    .eq("user_id", user.id)
    .order("due_date", { ascending: true });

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
            <h1 className="text-4xl font-bold mb-2">Assignment Tracker</h1>
            <p className="text-muted-foreground">Manage your assignments and track progress.</p>
          </div>
          <AssignmentTracker initialAssignments={assignments || []} courses={courses || []} userId={user.id} />
        </div>
      </main>
    </>
  );
}
