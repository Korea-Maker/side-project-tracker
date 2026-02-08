"use client";

import { useState, KeyboardEvent } from "react";
import type { Note } from "@/types";
import { formatDate } from "@/lib/utils";

interface NoteListProps {
  notes: Note[];
  projectId: string;
  onUpdate: () => void;
}

export default function NoteList({ notes, projectId, onUpdate }: NoteListProps) {
  const [newNoteContent, setNewNoteContent] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const sortedNotes = [...notes].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handleAddNote = async () => {
    if (!newNoteContent.trim() || isAdding) return;

    setIsAdding(true);
    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          content: newNoteContent.trim(),
        }),
      });

      if (response.ok) {
        setNewNoteContent("");
        onUpdate();
      }
    } catch (error) {
      console.error("Failed to add note:", error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      handleAddNote();
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      const response = await fetch(`/api/notes/${noteId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error("Failed to delete note:", error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <textarea
          value={newNoteContent}
          onChange={(e) => setNewNoteContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="새 메모 작성... (Ctrl/Cmd + Enter로 저장)"
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder-gray-500"
          rows={3}
          disabled={isAdding}
        />
        <div className="flex justify-end">
          <button
            onClick={handleAddNote}
            disabled={!newNoteContent.trim() || isAdding}
            className="rounded-lg bg-blue-500 px-4 py-2 font-medium text-white transition-all hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-700"
          >
            메모 추가
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {sortedNotes.map((note) => (
          <div
            key={note.id}
            className="group rounded-lg border border-gray-200 bg-white p-4 transition-all hover:border-gray-300 dark:border-gray-800 dark:bg-gray-950 dark:hover:border-gray-700"
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <p className="flex-1 whitespace-pre-wrap text-sm text-gray-900 dark:text-gray-100">
                {note.content}
              </p>
              <button
                onClick={() => handleDeleteNote(note.id)}
                className="shrink-0 opacity-0 transition-opacity hover:text-red-500 group-hover:opacity-100"
                aria-label="메모 삭제"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-500">
              {formatDate(note.createdAt)}
            </div>
          </div>
        ))}

        {sortedNotes.length === 0 && (
          <div className="py-8 text-center text-sm text-gray-500 dark:text-gray-500">
            아직 메모가 없습니다. 위에서 새 메모를 작성하세요.
          </div>
        )}
      </div>
    </div>
  );
}
