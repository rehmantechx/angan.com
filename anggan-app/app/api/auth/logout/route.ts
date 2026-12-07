// Office logout (migration Phase 4): deletes the session row for
// the anngan_session cookie and clears the cookie. Always answers
// {ok: true}, even when there was no session to delete.
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getPool } from "../../../../lib/db.mysql";
import { dbOr503, errorResponse } from "../../helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    const token = cookies().get("anngan_session")?.value || "";
    if (token) {
      try {
        await getPool().execute("DELETE FROM sessions WHERE id = ?", [token]);
      } catch {
        // The session is gone either way; the cookie is cleared below.
      }
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set("anngan_session", "", { httpOnly: true, path: "/", maxAge: 0 });
    return res;
  } catch (e) {
    return errorResponse(e);
  }
}
