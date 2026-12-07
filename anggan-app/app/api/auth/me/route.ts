// Who is signed in as the office (migration Phase 4): reads the
// anngan_session cookie through lib/session.ts and returns the
// session user, or 401 when there is no valid session.
import { NextResponse } from "next/server";
import { getSessionUser } from "../../../../lib/session";
import { dbOr503, errorResponse } from "../../helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in as the office to do that." }, { status: 401 });
    }
    return NextResponse.json(user);
  } catch (e) {
    return errorResponse(e);
  }
}
