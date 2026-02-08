export type ProjectStatus = "idea" | "active" | "done" | "archived";

export interface Project {
  id: string;
  title: string;
  description: string | null;
  status: ProjectStatus;
  techStack: string[];
  githubUrl: string | null;
  deployUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  completed: boolean;
  sortOrder: number;
}

export interface Note {
  id: string;
  projectId: string;
  content: string;
  createdAt: string;
}

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  idea: "아이디어",
  active: "진행 중",
  done: "완료",
  archived: "보관",
};

export const STATUS_COLORS: Record<ProjectStatus, string> = {
  idea: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  active: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  done: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  archived: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};
