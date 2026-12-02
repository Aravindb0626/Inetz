import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Blog } from "@/models/Blog";
import { FIRST_BLOG_POST } from "@/lib/blog-content";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await connectToDatabase();

    // Remove all previous blog entries so the first blog post is the clean canonical entry
    const deleted = await Blog.deleteMany({});

    const created = await Blog.create({
      ...FIRST_BLOG_POST,
      date: new Date(FIRST_BLOG_POST.date),
    });

    return NextResponse.json(
      {
        message: "Blog collection reset and seeded with the first blog post.",
        deletedCount: deleted.deletedCount,
        blog: created,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to seed blog";
    console.error("POST /api/blogs/seed Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
