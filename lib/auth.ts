import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export interface JWTUser {
  id: number;
  email: string;
  role: string;
  name: string;
}

export async function getUserFromToken(): Promise<JWTUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('reloop_token')?.value;
    if (!token) return null;
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTUser;
    return decoded;
  } catch {
    return null;
  }
}

type AuthResult =
  | { user: JWTUser; error: null }
  | { user: null; error: NextResponse };

// Use at the top of a route handler:
//   const { user, error } = await requireUser(['admin']);
//   if (error) return error;
// Returns 401 without a valid session, 403 if the role is not in `roles`.
export async function requireUser(roles?: string[]): Promise<AuthResult> {
  const user = await getUserFromToken();
  if (!user) return { user: null, error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  if (roles && !roles.includes(user.role)) {
    return { user: null, error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  }
  return { user, error: null };
}
