import { NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const rawRole = searchParams.get('role');
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  const role = rawRole?.toUpperCase();
  const allowedRoles = ['TEACHER', 'STUDENT', 'USER', 'ADMIN'];
  if (!role || !allowedRoles.includes(role)) {
    return NextResponse.json({ error: 'Invalid or missing role' }, { status: 403 });
  }

  try {
    let query = `
      SELECT 
        ss.id as schedule_id, 
        s.id AS subject_id,
        s.subject_code AS code,
        s.subject_name AS name,
        s.capacity,
        ss.day_of_week AS day,
        EXTRACT(HOUR FROM ss.start_time) + (EXTRACT(MINUTE FROM ss.start_time) / 60.0) AS start,
        EXTRACT(EPOCH FROM (ss.end_time - ss.start_time)) / 3600 AS duration,
        s.is_processed
      FROM subject_schedules ss
      JOIN subjects s ON ss.subject_id = s.id
    `;

    const values = [userId];

    if (role === 'TEACHER') {
      query += ` WHERE s.teacher_id = $1`;
    } else {
      query += ` JOIN registrations r ON r.subject_id = s.id 
                 WHERE r.student_id = $1`;
    }
    
    query += ` ORDER BY ss.day_of_week ASC, ss.start_time ASC`;

    const result = await pool.query(query, values);
    
    return NextResponse.json(result.rows);

  } catch (error) {
    console.error("Database Error:", error);
    return NextResponse.json(
      { error: 'Internal Server Error', details: error.message }, 
      { status: 500 }
    );
  }
}