import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireUser } from '@/lib/auth';
const query = (text: string, params?: any[]) => pool.query(text, params);

export async function GET() {
  const { error } = await requireUser(['admin']);
  if (error) return error;
  try {
    const users = await query(`
      SELECT
        u.id, u.name, u.email, u.role, u.department, u.created_at,
        i.name AS institution,
        COALESCE(p.pickup_count, 0)    AS pickup_count,
        COALESCE(p.collected, 0)       AS collected_count,
        COALESCE(ol.oil_listings, 0)   AS oil_listings,
        COALESCE(ew.ewaste_listings, 0) AS ewaste_listings,
        COALESCE(ob.bids, 0)           AS bids_placed
      FROM users u
      LEFT JOIN institutions i ON u.institution_id = i.id
      LEFT JOIN (
        SELECT user_id,
               COUNT(*) AS pickup_count,
               SUM(CASE WHEN status = 'collected' THEN 1 ELSE 0 END) AS collected
        FROM pickups GROUP BY user_id
      ) p ON p.user_id = u.id
      LEFT JOIN (
        SELECT user_id, COUNT(*) AS oil_listings FROM oil_listings GROUP BY user_id
      ) ol ON ol.user_id = u.id
      LEFT JOIN (
        SELECT user_id, COUNT(*) AS ewaste_listings FROM ewaste_listings GROUP BY user_id
      ) ew ON ew.user_id = u.id
      LEFT JOIN (
        SELECT buyer_id, COUNT(*) AS bids FROM oil_bids GROUP BY buyer_id
      ) ob ON ob.buyer_id = u.id
      ORDER BY u.created_at DESC
    `);

    const stats = await query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN role = 'admin'     THEN 1 ELSE 0 END) AS admins,
        SUM(CASE WHEN role = 'dept_head' THEN 1 ELSE 0 END) AS dept_heads,
        SUM(CASE WHEN role = 'buyer'     THEN 1 ELSE 0 END) AS buyers,
        SUM(CASE WHEN role = 'recycler'  THEN 1 ELSE 0 END) AS recyclers
      FROM users
    `);

    return NextResponse.json({ users: users.rows, stats: stats.rows[0] });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ users: [], stats: {} }, { status: 500 });
  }
}

// An admin may manage users of their own institution and network partners
// (buyers / recyclers, who have no institution), but never their own account.
async function canManage(adminId: number, targetId: number) {
  if (Number(targetId) === Number(adminId)) return 'You cannot change or delete your own account.';
  const r = await query(
    `SELECT t.id FROM users t, users a
     WHERE t.id = $1 AND a.id = $2
       AND (t.institution_id IS NULL OR t.institution_id = a.institution_id)`,
    [targetId, adminId]
  );
  return r.rows.length ? null : 'User not found.';
}

export async function PATCH(req: Request) {
  const { user, error } = await requireUser(['admin']);
  if (error) return error;
  try {
    const { id, role } = await req.json();
    const valid = ['admin', 'dept_head', 'buyer', 'recycler'];
    if (!valid.includes(role)) return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    const denied = await canManage(user.id, id);
    if (denied) return NextResponse.json({ error: denied }, { status: denied.startsWith('You') ? 403 : 404 });
    await query('UPDATE users SET role = $1 WHERE id = $2', [role, id]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { user, error } = await requireUser(['admin']);
  if (error) return error;
  try {
    const { id } = await req.json();
    const denied = await canManage(user.id, id);
    if (denied) return NextResponse.json({ error: denied }, { status: denied.startsWith('You') ? 403 : 404 });
    await query('DELETE FROM users WHERE id = $1', [id]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
