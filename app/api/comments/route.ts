import { handleCommentsError, jsonOk } from "@/lib/comments/http";
import { readMutationJson } from "@/lib/comments/request-security";
import { commentsService } from "@/lib/comments/service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const searchParams = new URL(request.url).searchParams;
    const programCode = searchParams.get("program") ?? "";
    const cursor = searchParams.get("cursor");

    return jsonOk(await commentsService.list(programCode, cursor));
  } catch (error) {
    return handleCommentsError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = await readMutationJson(request);
    return jsonOk(await commentsService.publish(request, input), { status: 201 });
  } catch (error) {
    return handleCommentsError(error);
  }
}
