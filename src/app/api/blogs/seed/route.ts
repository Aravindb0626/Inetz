import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db";
import { Blog } from "@/models/Blog";
import { FIRST_BLOG_POST } from "@/lib/blog-content";
import { verifyAdminRequest } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const auth = await verifyAdminRequest(req);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    await connectToDatabase();

    // Non-destructive: preserve ALL existing blog posts and only insert the first blog if missing.
    const existing = await Blog.findOne({ slug: FIRST_BLOG_POST.slug }).lean();
    if (existing) {
      return NextResponse.json(
        {
          message:
            "First blog post already exists. All existing blog posts were preserved.",
          created: false,
          blog: existing,
        },
        { status: 200 }
      );
    }

    const created = await Blog.create({
      ...FIRST_BLOG_POST,
      date: new Date(FIRST_BLOG_POST.date),
    });

    revalidatePath("/blog");
    revalidatePath(`/blog/${FIRST_BLOG_POST.slug}`);

    return NextResponse.json(
      {
        message:
          "First blog post saved successfully without deleting any existing blog posts.",
        created: true,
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
