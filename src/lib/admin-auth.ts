import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function verifyAdminRequest(req: NextRequest): Promise<{
  authorized: boolean;
  status: 401 | 403 | 200;
  error?: string;
}> {
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (token) {
    if (token.role === "admin") {
      return { authorized: true, status: 200 };
    }
    return { authorized: false, status: 403, error: "Admin access required." };
  }

  const session = await getServerSession(authOptions);
  if (session?.user) {
    const role = (session.user as { role?: string }).role;
    if (role === "admin") {
      return { authorized: true, status: 200 };
    }
    return { authorized: false, status: 403, error: "Admin access required." };
  }

  return { authorized: false, status: 401, error: "Authentication required." };
}
