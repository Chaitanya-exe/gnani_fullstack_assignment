import { createClient } from "@/utils/supabase/server";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      return Response.json({ error: "Not authenticated" }, { status: 401 });
    }

    return Response.json({ user: data.user });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "some error occurred" }, { status: 500 });
  }
}