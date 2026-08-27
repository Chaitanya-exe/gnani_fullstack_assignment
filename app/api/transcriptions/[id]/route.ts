import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { createServiceClient } from "@/utils/supabase/service";
import { getBatchJobStatus } from "@/utils/helper/gnai";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const service = createServiceClient();
    const { data: row, error } = await service
      .from("transcriptions")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (error || !row) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (row.status === "completed" || row.status === "failed") {
      return NextResponse.json(row);
    }

    if (!row.gnai_job_id) {
      return NextResponse.json({ error: "Job has no gnai_job_id" }, { status: 500 });
    }

    const gnaiStatus = await getBatchJobStatus(row.gnai_job_id);

    if (gnaiStatus.status === "processing") {
      return NextResponse.json({ ...row, status: "processing" });
    }

    const update =
      gnaiStatus.status === "completed"
        ? { status: "completed" as const, transcript_text: gnaiStatus.transcript }
        : { status: "failed" as const, error_message: gnaiStatus.error };

    const { data: updatedRow, error: updateError } = await service
      .from("transcriptions")
      .update(update)
      .eq("id", row.id)
      .select()
      .single();
    if (updateError) throw updateError;

    return NextResponse.json(updatedRow);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to check job status" }, { status: 500 });
  }
}