import "server-only";
import { decisionPrograms } from "@/lib/site-data";
import type { ProgramSummary } from "@/lib/comments/types";

const programsByCode = new Map(decisionPrograms.map((program) => [program.code, program]));

export function isValidProgramCode(value: unknown): value is string {
  return typeof value === "string" && programsByCode.has(value);
}

export function getProgramSummary(code: string): ProgramSummary | null {
  const program = programsByCode.get(code);
  return program ? { code: program.code, name: program.name, school: program.school } : null;
}

export function getProgramCodes(): string[] {
  return [...programsByCode.keys()];
}
