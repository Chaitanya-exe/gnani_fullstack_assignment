import { NextResponse, NextRequest} from "next/server";

export async function POST(request: NextRequest): Promise<NextResponse<unknown>>{
    try {
        const data = await request.formData();
        console.log(data.get("name"));
        return NextResponse.json({"message": "file recieved successfully"})
    } catch (error) {
        console.error(error);
        return NextResponse.json({"error": "Some error occured"})
    }
}