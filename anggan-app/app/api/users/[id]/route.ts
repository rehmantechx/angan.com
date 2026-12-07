// One office user: role change, owner (Full access) only.
import { NextResponse } from "next/server";
import { updateOfficeUserRole } from "../../../../lib/db.mysql";
import { requireFullAccess, HttpError } from "../../../../lib/session";
import { dbOr503, errorResponse, readJson } from "../../helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ROLES = ["Full access", "Staff", "View only"] as const;

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireFullAccess();
    const body = await readJson(req);
    if (!ROLES.includes(body.role as (typeof ROLES)[number])) {
      throw new HttpError(400, "role must be Full access, Staff or View only.");
    }
    await updateOfficeUserRole(params.id, body.role as "Full access" | "Staff" | "View only");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
