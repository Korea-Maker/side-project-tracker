"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import ProjectForm from "@/components/ProjectForm";
import TaskList from "@/components/TaskList";
import NoteList from "@/components/NoteList";
import DeleteConfirm from "@/components/DeleteConfirm";
import type { Project, Task, Note } from "@/types";
import { STATUS_LABELS, STATUS_COLORS } from "@/types";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    fetchProjectData();
  }, [projectId]);

  const fetchProjectData = async () => {
    try {
      setLoading(true);
      const [projectRes, tasksRes, notesRes] = await Promise.all([
        fetch(`/api/projects/${projectId}`),
        fetch(`/api/tasks?projectId=${projectId}`),
        fetch(`/api/notes?projectId=${projectId}`),
      ]);

      if (!projectRes.ok) throw new Error("Failed to fetch project");
      const projectData = await projectRes.json();
      const tasksData = tasksRes.ok ? await tasksRes.json() : [];
      const notesData = notesRes.ok ? await notesRes.json() : [];

      setProject(projectData);
      setTasks(tasksData);
      setNotes(notesData);
    } catch (error) {
      console.error("Failed to fetch project data:", error);
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (projectData: Partial<Project>) => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(projectData),
      });
      if (!res.ok) throw new Error("Failed to update project");
      const updated = await res.json();
      setProject(updated);
      setShowEditForm(false);
    } catch (error) {
      console.error("Failed to update project:", error);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete project");
      router.push("/");
    } catch (error) {
      console.error("Failed to delete project:", error);
    }
  };

  const handleTasksChange = (updatedTasks: Task[]) => {
    setTasks(updatedTasks);
  };

  const handleNotesChange = (updatedNotes: Note[]) => {
    setNotes(updatedNotes);
  };

  if (loading) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="space-y-6">
          <div className="h-8 w-32 bg-card rounded animate-pulse" />
          <div className="h-12 bg-card rounded-lg animate-pulse" />
          <div className="h-24 bg-card rounded-lg animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-64 bg-card rounded-lg animate-pulse" />
            <div className="h-64 bg-card rounded-lg animate-pulse" />
          </div>
        </div>
      </main>
    );
  }

  if (!project) {
    return null;
  }

  const statusColor = STATUS_COLORS[project.status];

  return (
    <main className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="space-y-6">
        {/* Back Link */}
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-muted hover:text-foreground transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          <span>돌아가기</span>
        </button>

        {/* Project Header */}
        <div className="bg-card border border-card-border rounded-lg p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-3xl font-bold">{project.title}</h1>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${statusColor}`}
                >
                  {STATUS_LABELS[project.status]}
                </span>
              </div>
              {project.description && (
                <p className="text-muted leading-relaxed">
                  {project.description}
                </p>
              )}
            </div>

            <div className="flex gap-2 sm:flex-shrink-0">
              <button
                onClick={() => setShowEditForm(true)}
                className="px-4 py-2 bg-accent hover:bg-accent-light text-white rounded-lg transition-colors font-medium"
              >
                수정
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 bg-danger hover:opacity-80 text-white rounded-lg transition-opacity font-medium"
              >
                삭제
              </button>
            </div>
          </div>

          {/* Tech Stack */}
          {project.techStack && project.techStack.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {/* Links */}
          <div className="flex flex-wrap gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-foreground text-background hover:opacity-80 rounded-lg transition-opacity text-sm font-medium"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z"
                  />
                </svg>
                GitHub
              </a>
            )}
            {project.deployUrl && (
              <a
                href={project.deployUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-light text-white rounded-lg transition-colors text-sm font-medium"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
                배포 링크
              </a>
            )}
          </div>
        </div>

        {/* Tasks and Notes Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TaskList
            projectId={projectId}
            tasks={tasks}
            onUpdate={fetchProjectData}
          />
          <NoteList
            projectId={projectId}
            notes={notes}
            onUpdate={fetchProjectData}
          />
        </div>
      </div>

      {/* Edit Form Modal */}
      {showEditForm && (
        <ProjectForm
          project={project}
          onSubmit={handleUpdate}
          onClose={() => setShowEditForm(false)}
        />
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <DeleteConfirm
          message={`"${project.title}" 프로젝트를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </main>
  );
}
