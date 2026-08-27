import { createClient } from "@/utils/supabase/server";

export async function POST(request: Request): Promise<Response>{
  try {
    const { email, password } = await request.json();
    const client = await createClient();

    const { data, error } = await client.auth.signUp({ email, password });

    if (error) {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json({ user: data.user });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "some error occurred" }, { status: 500 });
  }
}