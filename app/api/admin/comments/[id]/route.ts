import { requireAdminSession } from "@/lib/comments/admin-auth";
import { adminCommentsService } from "@/lib/comments/admin-service";
import { handleAdminError, jsonOk } from "@/lib/comments/http";
import { readMutationJson } from "@/lib/comments/request-security";
import { ValidationError } from "@/lib/comments/types";

export const dynamic = "force-dynamic";

type AdminCommentRouteContext = {
  params: Promise<{ id: string }>;
};

function readStatusInput(value: unknown): { status: unknown; reason: unknown } {
  if (!value || typeof value !== "object" || Array.isArray(value) || !("status" in value)) {
    throw new ValidationError("Yêu cầu kiểm duyệt không hợp lệ.", "status");
  }

  return { status: value.status, reason: "reason" in value ? value.reason : undefined };
}

export async function PATCH(request: Request, { params }: AdminCommentRouteContext) {
  try {
    requireAdminSession(request);
    const [{ id }, rawInput] = await Promise.all([params, readMutationJson(request)]);
    const input = readStatusInput(rawInput);
    await adminCommentsService.setStatus(id, input.status, input.reason);

    return jsonOk({ updated: true });
  } catch (error) {
    return handleAdminError(error);
  }
}
