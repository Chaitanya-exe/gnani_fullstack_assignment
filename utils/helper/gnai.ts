const BASE_URL = process.env.BASE_URL!;
const API_KEY = process.env.GNAI_API!;

const NON_TERMINAL = ["CREATED", "STARTING", "QUEUED", "IN_PROGRESS", "CANCELLING"];

export async function create_job(formData: FormData, file: File): Promise<string> {
  if (!API_KEY) throw new Error("API key not found");
  if (!file) throw new Error("audio file not found");

  const diarizationOn = formData.get("diarisation") === "true";

  const configuration: Record<string, unknown> = {
    model: "gnani-prisma-v2.5",
    language_code: formData.get("language") === "Hindi" ? "hi-IN" : "en-IN",
    mode: "transcribe",
    with_diarization: diarizationOn,
    is_multi_channel: false,
  };
  if (diarizationOn) configuration.num_speakers = 2;

  const payload = new FormData();
  payload.append("config", JSON.stringify(configuration));
  payload.append("files", file);


  const createRes = await fetch(`${BASE_URL}/stt/v3/batch/jobs`, {
    method: "POST",
    body: payload,
    headers: { "X-API-Key-ID": API_KEY },
  });
  if (!createRes.ok) {
    throw new Error(`GNAI create failed: ${createRes.status} ${await createRes.text()}`);
  }
  const { job_id } = await createRes.json();


  const startRes = await fetch(`${BASE_URL}/stt/v3/batch/jobs/${job_id}/start`, {
    method: "POST",
    headers: { "X-API-Key-ID": API_KEY },
  });
  if (!startRes.ok) {
    throw new Error(`GNAI start failed: ${startRes.status} ${await startRes.text()}`);
  }

  return job_id;
}

export async function getBatchJobStatus(jobId: string): Promise<
  | { status: "processing" }
  | { status: "completed"; transcript: string }
  | { status: "failed"; error: string }
> {
  const options = { headers: { "X-API-Key-ID": API_KEY } };

  const res = await fetch(`${BASE_URL}/stt/v3/batch/jobs/${jobId}`, options);
  if (!res.ok) throw new Error(`GNAI status check failed: ${res.status} ${await res.text()}`);
  const data = await res.json();

  if (NON_TERMINAL.includes(data.status)) {
    return { status: "processing" };
  }

  if (data.status === "COMPLETED") {
    const filesRes = await fetch(`${BASE_URL}/stt/v3/batch/jobs/${jobId}/files?status=COMPLETED`, options);
    if (res.status === 429) {
      return { status: "processing" };
    }
    if (!filesRes.ok) throw new Error(`GNAI files fetch failed: ${filesRes.status} ${await filesRes.text()}`);
    const info = await filesRes.json();

    const transcriptUrl = info?.data?.[0]?.transcript_url;
    if (!transcriptUrl) throw new Error("No transcript_url returned for completed job");

    const transcriptRes = await fetch(transcriptUrl);
    if (!transcriptRes.ok) throw new Error(`Transcript download failed: ${transcriptRes.status}`);
    const { full_transcript } = await transcriptRes.json();

    return { status: "completed", transcript: full_transcript };
  }


  return { status: "failed", error: data.cancel_reason ?? data.status };
}