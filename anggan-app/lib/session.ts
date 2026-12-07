// Office session guard for the /api routes. SERVER ONLY.
// The office session lives in the anngan_session cookie; its value
// is the id of a row in the sessions table (created on office login
// in Phase 4). No sessions exist yet, so every office route returns
// 401 until Phase 4 creates them. Nothing here touches Firebase:
// MySQL sessions replace Firebase office auth for the API.
import { cookies } from "next/headers";
import { getPool, mysqlOn } from "./db.mysql";

export type SessionUser = { id: string; email: string; name: string; role: "Full access" | "Staff" | "View only" };

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// The signed-in office session, or null when there is none, the
// cookie is unknown, or the session has expired. Never throws.
export async function getSessionUser(): Promise<SessionUser | null> {
  if (!mysqlOn()) return null;
  let token = "";
  try {
    token = cookies().get("anngan_session")?.value || "";
  } catch {
    return null;
  }
  if (!token) return null;
  try {
    const p = getPool();
    const [rows] = await p.execute(
      "SELECT s.user_id AS userId, s.email AS email, s.role AS role, u.name AS name " +
        "FROM sessions s LEFT JOIN users u ON u.id = s.user_id " +
        "WHERE s.id = ? AND s.expires_at > NOW() LIMIT 1",
      [token]
    );
    const list = rows as { userId: string; email: string; role: string; name: string | null }[];
    if (list.length === 0) return null;
    const r = list[0];
    return {
      id: r.userId,
      email: r.email,
      name: r.name || r.email,
      role: r.role as SessionUser["role"],
    };
  } catch {
    return null;
  }
}

// Office only: a valid session whose role is Full access or Staff.
// A View-only user can look but never change anything, so they get
// 403 here. Throws HttpError 401 when there is no session.
export async function requireOffice(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new HttpError(401, "Sign in as the office to do that.");
  if (user.role === "View only") throw new HttpError(403, "Your office role is View only. Ask the CEO to change it.");
  return user;
}

// Owner only: a valid session with role Full access. Used for staff
// role changes. Throws HttpError 401 without a session, 403 for any
// other role.
export async function requireFullAccess(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new HttpError(401, "Sign in as the office to do that.");
  if (user.role !== "Full access") throw new HttpError(403, "Only the office owner (Full access) can do that.");
  return user;
}
