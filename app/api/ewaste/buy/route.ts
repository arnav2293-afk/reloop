import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { user: authUser, error } = await requireUser(['buyer', 'recycler']);
  if (error) return error;
  const { listing_id } = await req.json();
  if (!listing_id) return NextResponse.json({ error: 'Missing listing_id' }, { status: 400 });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Only a listing that is still 'listed' can be bought; a second buyer gets 0 rows.
    const updated = await client.query(
      `UPDATE ewaste_listings SET status = 'matched', buyer_id = $2 WHERE id = $1 AND status = 'listed' RETURNING id`,
      [listing_id, authUser.id]
    );
    if (updated.rowCount === 0) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'This item is no longer available.' }, { status: 404 });
    }
    // Record the order so it appears in the transaction ledger.
    await client.query('INSERT INTO ewaste_orders (listing_id, buyer_id) VALUES ($1, $2)', [listing_id, authUser.id]);
    await client.query('COMMIT');
    return NextResponse.json({ success: true });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error(err);
    return NextResponse.json({ error: 'Purchase failed. Please try again.' }, { status: 500 });
  } finally {
    client.release();
  }
}
