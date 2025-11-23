import DashboardNavbar from "@/components/dashboard-navbar";
import DashboardSidebar from "@/components/dashboard-sidebar";
import { redirect } from "next/navigation";
import { createClient } from "../../../../supabase/server";
import NotesLibrary from "@/components/notes/notes-library";

export default async function NotesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/sign-in");
  }

  const { data: notes } = await supabase
    .from("notes")
    .select("*, course:courses(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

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
            <h1 className="text-4xl font-bold mb-2">Notes Library</h1>
            <p className="text-muted-foreground">Upload, organize, and share your study notes.</p>
          </div>
          <NotesLibrary initialNotes={notes || []} courses={courses || []} userId={user.id} />
        </div>
      </main>
    </>
  );
}
