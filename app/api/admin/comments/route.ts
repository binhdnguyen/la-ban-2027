import { requireAdminSession } from "@/lib/comments/admin-auth";
import { adminCommentsService } from "@/lib/comments/admin-service";
import { handleAdminError, jsonOk } from "@/lib/comments/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    requireAdminSession(request);
    const searchParams = new URL(request.url).searchParams;
    const comments = await adminCommentsService.list(
      searchParams.get("status"),
      searchParams.get("program"),
      searchParams.get("cursor"),
    );

    return jsonOk(comments);
  } catch (error) {
    return handleAdminError(error);
  }
}
