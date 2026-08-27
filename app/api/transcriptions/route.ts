import { NextResponse, NextRequest } from "next/server";
import { create_job } from "@/utils/helper/gnai";
import { createClient } from "@/utils/supabase/server";
import { createServiceClient } from "@/utils/supabase/service";

export async function POST(request: NextRequest): Promise<NextResponse<unknown>> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const formdata = await request.formData();
    const file = formdata.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "File not found" }, { status: 400 });

    const job_id = await create_job(formdata, file);

    const service = createServiceClient();
    const language_code = formdata.get("language") === "Hindi" ? "hi-IN" : "en-IN";
    const file_path = `${user.id}/${crypto.randomUUID()}-${file.name}`
    const { data: row, error: insertError } = await service
      .from("transcriptions")
      .insert({
        user_id: user.id,
        file_name: file.name,
        gnai_job_id: job_id,
        file_path,
        status: "processing",
      })
      .select()
      .single();
    if (insertError) throw insertError;

    return NextResponse.json({ message: "file received successfully", status: row.status, id: row.id });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Some error occurred" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("transcriptions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}