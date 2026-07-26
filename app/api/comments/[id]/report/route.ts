import { handleCommentsError, jsonOk } from "@/lib/comments/http";
import { readMutationJson } from "@/lib/comments/request-security";
import { commentsService } from "@/lib/comments/service";

export const dynamic = "force-dynamic";

type ReportRouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, { params }: ReportRouteContext) {
  try {
    const [{ id }, input] = await Promise.all([params, readMutationJson(request)]);
    return jsonOk(await commentsService.report(request, id, input), { status: 202 });
  } catch (error) {
    return handleCommentsError(error);
  }
}
