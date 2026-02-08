"use client";

import { useState, KeyboardEvent } from "react";
import type { Task } from "@/types";

interface TaskListProps {
  tasks: Task[];
  projectId: string;
  onUpdate: () => void;
}

export default function TaskList({ tasks, projectId, onUpdate }: TaskListProps) {
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const sortedTasks = [...tasks].sort((a, b) => a.sortOrder - b.sortOrder);

  const handleAddTask = async () => {
    if (!newTaskTitle.trim() || isAdding) return;

    setIsAdding(true);
    try {
      const maxSortOrder = tasks.length > 0 ? Math.max(...tasks.map((t) => t.sortOrder)) : 0;

      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          title: newTaskTitle.trim(),
          sortOrder: maxSortOrder + 1,
        }),
      });

      if (response.ok) {
        setNewTaskTitle("");
        onUpdate();
      }
    } catch (error) {
      console.error("Failed to add task:", error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleAddTask();
    }
  };

  const handleToggleTask = async (taskId: string, completed: boolean) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      });

      if (response.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error("Failed to toggle task:", error);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="새 작업 추가..."
          className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder-gray-500"
          disabled={isAdding}
        />
        <button
          onClick={handleAddTask}
          disabled={!newTaskTitle.trim() || isAdding}
          className="rounded-lg bg-blue-500 px-4 py-2.5 font-medium text-white transition-all hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-700"
        >
          추가
        </button>
      </div>

      <div className="space-y-2">
        {sortedTasks.map((task) => (
          <div
            key={task.id}
            className="group flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 transition-all hover:border-gray-300 dark:border-gray-800 dark:bg-gray-950 dark:hover:border-gray-700"
          >
            <input
              type="checkbox"
              checked={task.completed}
              onChange={(e) => handleToggleTask(task.id, e.target.checked)}
              className="h-5 w-5 cursor-pointer rounded border-gray-300 text-blue-500 transition-all focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-900"
            />
            <span
              className={`flex-1 transition-all ${
                task.completed
                  ? "text-gray-400 line-through dark:text-gray-600"
                  : "text-gray-900 dark:text-gray-100"
              }`}
            >
              {task.title}
            </span>
            <button
              onClick={() => handleDeleteTask(task.id)}
              className="opacity-0 transition-opacity hover:text-red-500 group-hover:opacity-100"
              aria-label="작업 삭제"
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
        ))}

        {sortedTasks.length === 0 && (
          <div className="py-8 text-center text-sm text-gray-500 dark:text-gray-500">
            아직 작업이 없습니다. 위에서 새 작업을 추가하세요.
          </div>
        )}
      </div>
    </div>
  );
}
