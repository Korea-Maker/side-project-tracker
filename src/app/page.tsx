"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import KanbanBoard from "@/components/KanbanBoard";
import ProjectForm from "@/components/ProjectForm";
import EmptyState from "@/components/EmptyState";
import type { Project, ProjectStatus } from "@/types";

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/projects");
      if (!res.ok) throw new Error("Failed to fetch projects");
      const data = await res.json();
      setProjects(data);
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleProjectClick = (project: Project) => {
    router.push(`/projects/${project.id}`);
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setShowForm(true);
  };

  const handleDelete = async (projectId: string) => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete project");
      setProjects(projects.filter((p) => p.id !== projectId));
    } catch (error) {
      console.error("Failed to delete project:", error);
    }
  };

  const handleStatusChange = async (projectId: string, newStatus: ProjectStatus) => {
    try {
      const res = await fetch("/api/projects/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");

      setProjects(
        projects.map((p) =>
          p.id === projectId ? { ...p, status: newStatus } : p
        )
      );
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const handleFormSubmit = async (projectData: Partial<Project>) => {
    try {
      if (editingProject) {
        const res = await fetch(`/api/projects/${editingProject.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(projectData),
        });
        if (!res.ok) throw new Error("Failed to update project");
        const updated = await res.json();
        setProjects(projects.map((p) => (p.id === updated.id ? updated : p)));
      } else {
        const res = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(projectData),
        });
        if (!res.ok) throw new Error("Failed to create project");
        const newProject = await res.json();
        setProjects([...projects, newProject]);
      }
      setShowForm(false);
      setEditingProject(null);
    } catch (error) {
      console.error("Failed to save project:", error);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingProject(null);
  };

  if (loading) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-4">
              <div className="h-8 bg-card rounded-lg animate-pulse" />
              <div className="h-32 bg-card rounded-lg animate-pulse" />
              <div className="h-32 bg-card rounded-lg animate-pulse" />
            </div>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          프로젝트 ({projects.length})
        </h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:from-blue-600 hover:to-purple-700 hover:shadow-md"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          새 프로젝트
        </button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          title="프로젝트가 없습니다"
          description="첫 번째 사이드 프로젝트를 추가해보세요!"
          actionLabel="새 프로젝트"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <KanbanBoard
          projects={projects}
          onProjectClick={handleProjectClick}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      )}

      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-8 right-8 flex items-center justify-center w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-full shadow-lg transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 z-50"
        aria-label="새 프로젝트"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
      </button>

      {showForm && (
        <ProjectForm
          project={editingProject ?? undefined}
          onSubmit={handleFormSubmit}
          onClose={handleFormClose}
        />
      )}
    </main>
  );
}
