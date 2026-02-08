"use client";

import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";
import { useState } from "react";
import type { Project, ProjectStatus } from "@/types";
import { STATUS_LABELS } from "@/types";
import ProjectCard from "./ProjectCard";

interface KanbanBoardProps {
  projects: Project[];
  onStatusChange: (id: string, newStatus: ProjectStatus) => void;
  onProjectClick: (project: Project) => void;
  onEdit: (project: Project) => void;
  onDelete: (projectId: string) => void;
}

const COLUMNS: ProjectStatus[] = ["idea", "active", "done", "archived"];

const COLUMN_COLORS: Record<ProjectStatus, string> = {
  idea: "bg-yellow-500 dark:bg-yellow-600",
  active: "bg-blue-500 dark:bg-blue-600",
  done: "bg-green-500 dark:bg-green-600",
  archived: "bg-gray-500 dark:bg-gray-600",
};

function DroppableColumn({ status, projects: columnProjects, onProjectClick, onEdit, onDelete }: {
  status: ProjectStatus;
  projects: Project[];
  onProjectClick: (project: Project) => void;
  onEdit: (project: Project) => void;
  onDelete: (projectId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[500px] flex-col rounded-xl p-4 transition-colors ${
        isOver ? "bg-blue-50 ring-2 ring-blue-300 dark:bg-blue-950 dark:ring-blue-700" : "bg-gray-50 dark:bg-gray-900"
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`h-3 w-3 rounded-full ${COLUMN_COLORS[status]}`} />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {STATUS_LABELS[status]}
          </h2>
        </div>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
          {columnProjects.length}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {columnProjects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onClick={() => onProjectClick(project)}
            onEdit={() => onEdit(project)}
            onDelete={() => onDelete(project.id)}
          />
        ))}
      </div>
    </div>
  );
}

export default function KanbanBoard({ projects, onStatusChange, onProjectClick, onEdit, onDelete }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const projectId = active.id as string;
    const newStatus = over.id as ProjectStatus;

    const project = projects.find((p) => p.id === projectId);
    if (project && project.status !== newStatus) {
      onStatusChange(projectId, newStatus);
    }
  };

  const getProjectsByStatus = (status: ProjectStatus) =>
    projects.filter((p) => p.status === status);

  const activeProject = activeId ? projects.find((p) => p.id === activeId) : null;

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {COLUMNS.map((status) => (
          <DroppableColumn key={status} status={status} projects={getProjectsByStatus(status)} onProjectClick={onProjectClick} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </div>

      <DragOverlay>
        {activeProject ? (
          <div className="rotate-3 opacity-80">
            <ProjectCard
              project={activeProject}
              onClick={() => {}}
              onEdit={() => {}}
              onDelete={() => {}}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
