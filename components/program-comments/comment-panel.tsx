"use client";

import { CircleAlert, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { CommentForm } from "@/components/program-comments/comment-form";
import { CommentList } from "@/components/program-comments/comment-list";
import {
  CommentClientError,
  fetchComments,
  isCommentRequestAbort,
} from "@/components/program-comments/client";
import type { CommentPage, ProgramSummary, PublicComment } from "@/lib/comments/types";

type CommentPanelProps = {
  program: ProgramSummary | null;
  opener: HTMLButtonElement | null;
  onClose(): void;
  onVisibleCountChange(code: string, count: number): void;
};

type ProgramCommentState = CommentPage & {
  phase: "idle" | "loading" | "ready" | "error";
  error: string;
  isLoadingMore: boolean;
  loadMoreError: string;
};

const emptyProgramState: ProgramCommentState = {
  comments: [],
  nextCursor: null,
  visibleCount: 0,
  phase: "idle",
  error: "",
  isLoadingMore: false,
  loadMoreError: "",
};

function loadingErrorMessage(error: unknown): string {
  if (error instanceof CommentClientError) return error.message;
  return "Không thể tải bình luận lúc này. Vui lòng thử lại.";
}

function mergeOlderComments(current: PublicComment[], older: PublicComment[]): PublicComment[] {
  const knownIds = new Set(current.map((comment) => comment.id));
  return [...current, ...older.filter((comment) => !knownIds.has(comment.id))];
}

export function CommentPanel({ program, opener, onClose, onVisibleCountChange }: CommentPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const loadControllerRef = useRef<AbortController | null>(null);
  const bodyOverflowRef = useRef("");
  const scrollLockedRef = useRef(false);
  const lastOpenerRef = useRef<HTMLButtonElement | null>(null);
  const activeProgramCodeRef = useRef<string | null>(null);
  const confirmedCommentIdsRef = useRef(new Set<string>());
  const visibleCountsRef = useRef<Record<string, number>>({});
  const countRevisionsRef = useRef<Record<string, number>>({});
  const [programStates, setProgramStates] = useState<Record<string, ProgramCommentState>>({});
  const [statusMessage, setStatusMessage] = useState("");
  const activeState = program ? programStates[program.code] ?? emptyProgramState : emptyProgramState;

  const lockBodyScroll = useCallback(() => {
    if (scrollLockedRef.current) return;
    bodyOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    scrollLockedRef.current = true;
  }, []);

  const unlockBodyScroll = useCallback(() => {
    if (!scrollLockedRef.current) return;
    document.body.style.overflow = bodyOverflowRef.current;
    scrollLockedRef.current = false;
  }, []);

  const restoreOpenerFocus = useCallback(() => {
    const target = lastOpenerRef.current;
    if (target?.isConnected) target.focus();
  }, []);

  const setProgramStatus = useCallback((programCode: string, message: string) => {
    if (activeProgramCodeRef.current === programCode) setStatusMessage(message);
  }, []);

  const loadFirstPage = useCallback(
    async (programCode: string) => {
      loadControllerRef.current?.abort();
      const controller = new AbortController();
      const countRevision = countRevisionsRef.current[programCode] ?? 0;
      loadControllerRef.current = controller;
      setProgramStates((current) => ({
        ...current,
        [programCode]: {
          ...(current[programCode] ?? emptyProgramState),
          phase: "loading",
          error: "",
          isLoadingMore: false,
          loadMoreError: "",
        },
      }));
      setProgramStatus(programCode, `Đang tải bình luận về ${programCode}…`);

      try {
        const page = await fetchComments(programCode, null, controller.signal);
        if (controller.signal.aborted) return;

        const resolvedVisibleCount =
          (countRevisionsRef.current[programCode] ?? 0) === countRevision
            ? page.visibleCount
            : visibleCountsRef.current[programCode] ?? page.visibleCount;
        visibleCountsRef.current[programCode] = resolvedVisibleCount;
        setProgramStates((current) => {
          const previous = current[programCode] ?? emptyProgramState;
          const pageIds = new Set(page.comments.map((comment) => comment.id));
          const confirmedComments = previous.comments.filter(
            (comment) => confirmedCommentIdsRef.current.has(comment.id) && !pageIds.has(comment.id),
          );
          for (const comment of page.comments) confirmedCommentIdsRef.current.delete(comment.id);

          return {
            ...current,
            [programCode]: {
              ...page,
              comments: [...confirmedComments, ...page.comments],
              visibleCount: resolvedVisibleCount,
              phase: "ready",
              error: "",
              isLoadingMore: false,
              loadMoreError: "",
            },
          };
        });
        onVisibleCountChange(programCode, resolvedVisibleCount);
        setProgramStatus(
          programCode,
          page.visibleCount === 0
            ? `Chưa có bình luận về ${programCode}.`
            : `Đã tải ${page.comments.length} bình luận về ${programCode}.`,
        );
      } catch (error) {
        if (isCommentRequestAbort(error)) return;
        const message = loadingErrorMessage(error);
        setProgramStates((current) => ({
          ...current,
          [programCode]: {
            ...(current[programCode] ?? emptyProgramState),
            phase: "error",
            error: message,
            isLoadingMore: false,
            loadMoreError: "",
          },
        }));
        setProgramStatus(programCode, message);
      }
    },
    [onVisibleCountChange, setProgramStatus],
  );

  useLayoutEffect(() => {
    activeProgramCodeRef.current = program?.code ?? null;
  }, [program]);

  useEffect(() => {
    if (opener) lastOpenerRef.current = opener;
  }, [opener]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (program) {
      if (!dialog.open) dialog.showModal();
      lockBodyScroll();
      return;
    }

    loadControllerRef.current?.abort();
    if (dialog.open) dialog.close();
    unlockBodyScroll();
    restoreOpenerFocus();
  }, [lockBodyScroll, program, restoreOpenerFocus, unlockBodyScroll]);

  useEffect(() => {
    if (!program) return;
    const programCode = program.code;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) void loadFirstPage(programCode);
    });

    return () => {
      cancelled = true;
      loadControllerRef.current?.abort();
    };
  }, [loadFirstPage, program]);

  useEffect(
    () => () => {
      loadControllerRef.current?.abort();
      unlockBodyScroll();
      restoreOpenerFocus();
    },
    [restoreOpenerFocus, unlockBodyScroll],
  );

  function closePanel() {
    activeProgramCodeRef.current = null;
    loadControllerRef.current?.abort();
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    unlockBodyScroll();
    restoreOpenerFocus();
    onClose();
  }

  function handlePublished(result: { comment: PublicComment; visibleCount: number }) {
    const programCode = result.comment.programCode;
    confirmedCommentIdsRef.current.add(result.comment.id);
    visibleCountsRef.current[programCode] = result.visibleCount;
    countRevisionsRef.current[programCode] = (countRevisionsRef.current[programCode] ?? 0) + 1;
    setProgramStates((current) => {
      const previous = current[programCode] ?? emptyProgramState;
      return {
        ...current,
        [programCode]: {
          ...previous,
          comments: [result.comment, ...previous.comments.filter((comment) => comment.id !== result.comment.id)],
          visibleCount: result.visibleCount,
          phase: previous.phase === "loading" ? "loading" : "ready",
          error: "",
          isLoadingMore: false,
          loadMoreError: "",
        },
      };
    });
    onVisibleCountChange(programCode, result.visibleCount);
  }

  async function handleLoadMore() {
    if (!program || activeState.phase !== "ready" || !activeState.nextCursor || activeState.isLoadingMore) return;
    const programCode = program.code;
    const cursor = activeState.nextCursor;
    loadControllerRef.current?.abort();
    const controller = new AbortController();
    const countRevision = countRevisionsRef.current[programCode] ?? 0;
    loadControllerRef.current = controller;
    setProgramStates((current) => ({
      ...current,
      [programCode]: {
        ...(current[programCode] ?? emptyProgramState),
        isLoadingMore: true,
        loadMoreError: "",
      },
    }));
    setProgramStatus(programCode, `Đang tải thêm bình luận về ${programCode}…`);

    try {
      const page = await fetchComments(programCode, cursor, controller.signal);
      if (controller.signal.aborted) return;
      const resolvedVisibleCount =
        (countRevisionsRef.current[programCode] ?? 0) === countRevision
          ? page.visibleCount
          : visibleCountsRef.current[programCode] ?? page.visibleCount;
      visibleCountsRef.current[programCode] = resolvedVisibleCount;

      setProgramStates((current) => {
        const previous = current[programCode] ?? emptyProgramState;
        return {
          ...current,
          [programCode]: {
            ...previous,
            comments: mergeOlderComments(previous.comments, page.comments),
            nextCursor: page.nextCursor,
            visibleCount: resolvedVisibleCount,
            phase: "ready",
            error: "",
            isLoadingMore: false,
            loadMoreError: "",
          },
        };
      });
      onVisibleCountChange(programCode, resolvedVisibleCount);
      setProgramStatus(programCode, `Đã tải thêm ${page.comments.length} bình luận về ${programCode}.`);
    } catch (error) {
      if (isCommentRequestAbort(error)) return;
      const message = loadingErrorMessage(error);
      setProgramStates((current) => ({
        ...current,
        [programCode]: {
          ...(current[programCode] ?? emptyProgramState),
          isLoadingMore: false,
          loadMoreError: message,
        },
      }));
      setProgramStatus(programCode, message);
    }
  }

  const schoolClass = program ? `school-${program.school.toLowerCase()}` : "";

  return (
    <dialog
      ref={dialogRef}
      className={`comment-dialog ${schoolClass}`}
      aria-labelledby="comment-panel-title"
      onCancel={(event) => {
        event.preventDefault();
        closePanel();
      }}
    >
      <div className="comment-panel">
        <header className="comment-panel__header">
          <div>
            <p className="eyebrow">CHƯƠNG 02 · TRAO ĐỔI CÔNG KHAI</p>
            <h2 id="comment-panel-title">
              {program ? `Bình luận về ${program.code}` : "Bình luận chương trình"}
            </h2>
            {program ? <p>{program.school} · {program.name}</p> : null}
          </div>
          <button className="comment-panel__close" type="button" aria-label="Đóng bảng bình luận" onClick={closePanel}>
            <X aria-hidden="true" />
          </button>
        </header>

        <div className="comment-panel__body">
          {program ? (
            <>
              <CommentForm
                key={program.code}
                programCode={program.code}
                onPublished={handlePublished}
                onStatusChange={(message) => setProgramStatus(program.code, message)}
              />

              <section className="comment-stream" aria-labelledby="comment-stream-title">
                <div className="comment-stream__heading">
                  <div>
                    <p className="eyebrow">DÒNG BÌNH LUẬN</p>
                    <h3 id="comment-stream-title">Mới nhất trước</h3>
                  </div>
                  {activeState.phase === "ready" ? <span>{activeState.visibleCount} bình luận</span> : null}
                </div>

                {activeState.phase === "loading" && activeState.comments.length === 0 ? (
                  <p className="comment-panel__state">Đang tải bình luận…</p>
                ) : null}

                {activeState.phase === "error" ? (
                  <div className="comment-panel__state comment-panel__state--error">
                    <p>
                      <CircleAlert aria-hidden="true" />
                      <span>{activeState.error}</span>
                    </p>
                    <button type="button" onClick={() => void loadFirstPage(program.code)}>Thử lại</button>
                  </div>
                ) : null}

                {activeState.phase === "ready" && activeState.comments.length === 0 ? (
                  <p className="comment-panel__state">Chưa có bình luận. Bạn có thể mở đầu cuộc trao đổi.</p>
                ) : null}

                {activeState.comments.length > 0 ? (
                  <CommentList
                    comments={activeState.comments}
                    nextCursor={activeState.phase === "ready" ? activeState.nextCursor : null}
                    isLoadingMore={activeState.isLoadingMore}
                    loadMoreError={activeState.loadMoreError}
                    onLoadMore={() => void handleLoadMore()}
                    onStatusChange={(message) => setProgramStatus(program.code, message)}
                  />
                ) : null}
              </section>
            </>
          ) : null}
        </div>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {statusMessage}
        </p>
      </div>
    </dialog>
  );
}
