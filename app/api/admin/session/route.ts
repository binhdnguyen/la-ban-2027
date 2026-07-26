import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  AdminAuthorizationError,
  createAdminSessionToken,
  verifyAdminPassword,
} from "@/lib/comments/admin-auth";
import { getCommentsEnv } from "@/lib/comments/env";
import { handleAdminError, jsonOk } from "@/lib/comments/http";
import { consumeRateLimit } from "@/lib/comments/rate-limit";
import { getVisitorKey, readMutationJson, requireSameOrigin } from "@/lib/comments/request-security";
import { ValidationError } from "@/lib/comments/types";

export const dynamic = "force-dynamic";

const MAX_PASSWORD_CODE_POINTS = 1_024;

function readLoginInput(value: unknown): { password: string } {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).length !== 1 ||
    !("password" in value) ||
    typeof value.password !== "string" ||
    [...value.password].length > MAX_PASSWORD_CODE_POINTS
  ) {
    throw new ValidationError("Yêu cầu đăng nhập không hợp lệ.", "password");
  }

  return { password: value.password };
}

function sessionCookie(token: string, request: Request): string {
  const attributes = [
    `${ADMIN_SESSION_COOKIE_NAME}=${token}`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/",
    `Max-Age=${ADMIN_SESSION_MAX_AGE_SECONDS}`,
  ];
  if (new URL(request.url).protocol === "https:") {
    attributes.push("Secure");
  }

  return attributes.join("; ");
}

function expiredSessionCookie(request: Request): string {
  const attributes = [
    `${ADMIN_SESSION_COOKIE_NAME}=`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/",
    "Max-Age=0",
  ];
  if (new URL(request.url).protocol === "https:") {
    attributes.push("Secure");
  }

  return attributes.join("; ");
}

export async function POST(request: Request) {
  try {
    const input = readLoginInput(await readMutationJson(request));
    const environment = getCommentsEnv();
    await consumeRateLimit("admin_login", getVisitorKey(request));
    if (!verifyAdminPassword(input.password, environment.adminPassword)) {
      throw new AdminAuthorizationError();
    }

    const token = createAdminSessionToken(environment.adminSessionSecret);
    return jsonOk(
      { authenticated: true },
      { headers: { "Set-Cookie": sessionCookie(token, request) } },
    );
  } catch (error) {
    return handleAdminError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    requireSameOrigin(request);
    return jsonOk({ authenticated: false }, { headers: { "Set-Cookie": expiredSessionCookie(request) } });
  } catch (error) {
    return handleAdminError(error);
  }
}
