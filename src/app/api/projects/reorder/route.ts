import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, newStatus } = body;

    if (!projectId || !newStatus) {
      return NextResponse.json(
        { error: "projectId and newStatus are required" },
        { status: 400 }
      );
    }

    const validStatuses = ["idea", "active", "done", "archived"];
    if (!validStatuses.includes(newStatus)) {
      return NextResponse.json(
        { error: "Invalid status value" },
        { status: 400 }
      );
    }

    const updated = await db
      .update(projects)
      .set({
        status: newStatus,
        updatedAt: sql`(datetime('now'))`,
      })
      .where(eq(projects.id, projectId))
      .returning();

    if (!updated.length) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error("Failed to reorder project:", error);
    return NextResponse.json(
      { error: "Failed to reorder project" },
      { status: 500 }
    );
  }
}
