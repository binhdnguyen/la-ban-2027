import { handleCommentsError, jsonOk } from "@/lib/comments/http";
import { commentsService } from "@/lib/comments/service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return jsonOk({ counts: await commentsService.getCounts() });
  } catch (error) {
    return handleCommentsError(error);
  }
}
