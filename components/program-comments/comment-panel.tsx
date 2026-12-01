"use client";

import { CircleAlert, X } from "lucide-react";
import { type KeyboardEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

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

function compareCommentsChronologically(left: PublicComment, right: PublicComment): number {
  if (left.createdAt !== right.createdAt) return left.createdAt < right.createdAt ? -1 : 1;
  if (left.id === right.id) return 0;
  return left.id < right.id ? -1 : 1;
}

function mergeCommentsChronologically(...groups: PublicComment[][]): PublicComment[] {
  const commentsById = new Map<string, PublicComment>();
  for (const comments of groups) {
    for (const comment of comments) commentsById.set(comment.id, comment);
  }

  return [...commentsById.values()].sort(compareCommentsChronologically);
}

function isRendered(element: HTMLElement): boolean {
  if (typeof element.checkVisibility === "function") {
    return element.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true });
  }

  for (let current: HTMLElement | null = element; current; current = current.parentElement) {
    const style = getComputedStyle(current);
    if (style.display === "none" || style.visibility === "hidden") return false;
  }
  return true;
}

type ConfirmedCommentRevision = {
  programCode: string;
  revision: number;
};

function reconcileFirstPageComments(
  previous: PublicComment[],
  fresh: PublicComment[],
  programCode: string,
  requestStartRevision: number,
  confirmedRevisions: Map<string, ConfirmedCommentRevision>,
): PublicComment[] {
  const freshIds = new Set(fresh.map((comment) => comment.id));
  const locallyConfirmedAfterRequest = previous.filter((comment) => {
    const confirmation = confirmedRevisions.get(comment.id);
    return (
      confirmation?.programCode === programCode &&
      confirmation.revision > requestStartRevision &&
      !freshIds.has(comment.id)
    );
  });

  for (const [commentId, confirmation] of confirmedRevisions) {
    if (
      confirmation.programCode === programCode &&
      (confirmation.revision <= requestStartRevision || freshIds.has(commentId))
    ) {
      confirmedRevisions.delete(commentId);
    }
  }

  return mergeCommentsChronologically(fresh, locallyConfirmedAfterRequest);
}

export function CommentPanel({ program, opener, onClose, onVisibleCountChange }: CommentPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const loadControllerRef = useRef<AbortController | null>(null);
  const bodyOverflowRef = useRef("");
  const scrollLockedRef = useRef(false);
  const lastOpenerRef = useRef<HTMLButtonElement | null>(null);
  const activeProgramCodeRef = useRef<string | null>(null);
  const confirmedCommentRevisionsRef = useRef(new Map<string, ConfirmedCommentRevision>());
  const visibleCountsRef = useRef<Record<string, number>>({});
  const publicationRevisionsRef = useRef<Record<string, number>>({});
  const programStatesRef = useRef<Record<string, ProgramCommentState>>({});
  const [programStates, setProgramStates] = useState<Record<string, ProgramCommentState>>({});
  const [statusMessage, setStatusMessage] = useState("");
  const activeState = program ? programStates[program.code] ?? emptyProgramState : emptyProgramState;

  const updateProgramState = useCallback(
    (programCode: string, update: (previous: ProgramCommentState) => ProgramCommentState) => {
      const current = programStatesRef.current;
      const nextState = update(current[programCode] ?? emptyProgramState);
      const next = { ...current, [programCode]: nextState };
      programStatesRef.current = next;
      setProgramStates(next);
      return nextState;
    },
    [],
  );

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
      const requestStartRevision = publicationRevisionsRef.current[programCode] ?? 0;
      loadControllerRef.current = controller;
      updateProgramState(programCode, (previous) => ({
        ...previous,
        phase: "loading",
        error: "",
        isLoadingMore: false,
        loadMoreError: "",
      }));
      setProgramStatus(programCode, `Đang tải bình luận về ${programCode}…`);

      try {
        const page = await fetchComments(programCode, null, controller.signal);
        if (controller.signal.aborted) return;

        const resolvedVisibleCount =
          (publicationRevisionsRef.current[programCode] ?? 0) === requestStartRevision
            ? page.visibleCount
            : visibleCountsRef.current[programCode] ?? page.visibleCount;
        visibleCountsRef.current[programCode] = resolvedVisibleCount;
        const nextState = updateProgramState(programCode, (previous) => ({
          ...page,
          comments: reconcileFirstPageComments(
            previous.comments,
            page.comments,
            programCode,
            requestStartRevision,
            confirmedCommentRevisionsRef.current,
          ),
          visibleCount: resolvedVisibleCount,
          phase: "ready",
          error: "",
          isLoadingMore: false,
          loadMoreError: "",
        }));
        onVisibleCountChange(programCode, nextState.visibleCount);
        setProgramStatus(
          programCode,
          nextState.comments.length === 0
            ? `Chưa có bình luận về ${programCode}.`
            : `Đã tải ${nextState.comments.length} bình luận về ${programCode}.`,
        );
      } catch (error) {
        if (isCommentRequestAbort(error)) return;
        const message = loadingErrorMessage(error);
        updateProgramState(programCode, (previous) => ({
          ...previous,
          phase: "error",
          error: message,
          isLoadingMore: false,
          loadMoreError: "",
        }));
        setProgramStatus(programCode, message);
      }
    },
    [onVisibleCountChange, setProgramStatus, updateProgramState],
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

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;

    const dialog = event.currentTarget;
    const focusable = [...dialog.querySelectorAll<HTMLElement>("button, [href], input, select, textarea, summary, [tabindex]")]
      .filter((element) => {
        const closedDetails = element.closest("details:not([open])");
        return (
          isRendered(element) &&
          !element.matches(":disabled") &&
          element.tabIndex >= 0 &&
          (!closedDetails || (element.tagName === "SUMMARY" && element.parentElement === closedDetails))
        );
      });
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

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
    const revision = (publicationRevisionsRef.current[programCode] ?? 0) + 1;
    publicationRevisionsRef.current[programCode] = revision;
    confirmedCommentRevisionsRef.current.set(result.comment.id, { programCode, revision });
    visibleCountsRef.current[programCode] = result.visibleCount;
    const nextState = updateProgramState(programCode, (previous) => ({
      ...previous,
      comments: mergeCommentsChronologically(previous.comments, [result.comment]),
      visibleCount: result.visibleCount,
      phase: previous.phase,
      error: previous.error,
      isLoadingMore: false,
      loadMoreError: "",
    }));
    onVisibleCountChange(programCode, nextState.visibleCount);
  }

  async function handleLoadMore() {
    if (!program || activeState.phase !== "ready" || !activeState.nextCursor || activeState.isLoadingMore) return;
    const programCode = program.code;
    const cursor = activeState.nextCursor;
    loadControllerRef.current?.abort();
    const controller = new AbortController();
    const requestStartRevision = publicationRevisionsRef.current[programCode] ?? 0;
    loadControllerRef.current = controller;
    updateProgramState(programCode, (previous) => ({
      ...previous,
      isLoadingMore: true,
      loadMoreError: "",
    }));
    setProgramStatus(programCode, `Đang tải thêm bình luận về ${programCode}…`);

    try {
      const page = await fetchComments(programCode, cursor, controller.signal);
      if (controller.signal.aborted) return;
      const resolvedVisibleCount =
        (publicationRevisionsRef.current[programCode] ?? 0) === requestStartRevision
          ? page.visibleCount
          : visibleCountsRef.current[programCode] ?? page.visibleCount;
      visibleCountsRef.current[programCode] = resolvedVisibleCount;

      const previousState = programStatesRef.current[programCode] ?? emptyProgramState;
      const comments = mergeCommentsChronologically(previousState.comments, page.comments);
      const addedCount = comments.length - previousState.comments.length;
      const nextState = updateProgramState(programCode, () => ({
        ...previousState,
        comments,
        nextCursor: page.nextCursor,
        visibleCount: resolvedVisibleCount,
        phase: "ready",
        error: "",
        isLoadingMore: false,
        loadMoreError: "",
      }));
      onVisibleCountChange(programCode, nextState.visibleCount);
      setProgramStatus(programCode, `Đã tải thêm ${addedCount} bình luận về ${programCode}.`);
    } catch (error) {
      if (isCommentRequestAbort(error)) return;
      const message = loadingErrorMessage(error);
      updateProgramState(programCode, (previous) => ({
        ...previous,
        isLoadingMore: false,
        loadMoreError: message,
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
      onKeyDown={handleDialogKeyDown}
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
                    <h3 id="comment-stream-title">Cũ nhất trước</h3>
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
