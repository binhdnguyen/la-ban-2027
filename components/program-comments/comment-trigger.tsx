"use client";

import { MessageCircle } from "lucide-react";
import { forwardRef, type MouseEvent } from "react";

type CommentTriggerProps = {
  programCode: string;
  count?: number;
  onClick(event: MouseEvent<HTMLButtonElement>): void;
};

export const CommentTrigger = forwardRef<HTMLButtonElement, CommentTriggerProps>(
  function CommentTrigger({ programCode, count, onClick }, ref) {
    const label =
      count === undefined
        ? `Mở bình luận về ${programCode}`
        : `Mở ${count} bình luận về ${programCode}`;

    return (
      <button
        ref={ref}
        className="program-comment-trigger"
        type="button"
        aria-label={label}
        onClick={onClick}
      >
        <MessageCircle aria-hidden="true" />
        {count !== undefined ? <span aria-hidden="true">{count}</span> : null}
      </button>
    );
  },
);
