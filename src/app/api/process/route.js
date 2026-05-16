import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function POST(req) {
  const { subjectId } = await req.json();
  const client = await pool.connect();

  try {
    await client.query("BEGIN"); 

    const subjectQuery = `
      SELECT id, capacity, subject_name 
      FROM subjects 
      WHERE id = $1 FOR UPDATE
    `;

    const subjectRes = await client.query(subjectQuery, [subjectId]);

    if (subjectRes.rows.length === 0) {
      throw new Error("ไม่พบข้อมูลวิชาที่ระบุ");
    }

    const { capacity, subject_name } = subjectRes.rows[0];

    const registrationQuery = `
      SELECT id 
      FROM registrations
      WHERE subject_id = $1 
      AND status = 'pending'
      ORDER BY point_invested DESC, random_weight DESC
    `;
    const regRes = await client.query(registrationQuery, [subjectId]);

    const allCandidates = regRes.rows;

    const successIds = allCandidates
      .slice(0, capacity)
      .map(row => row.id);

    const failedIds = allCandidates
      .slice(capacity)
      .map(row => row.id);

    if (successIds.length > 0) {
      await client.query(
        "UPDATE registrations SET status = 'accepted', processed_at = NOW() WHERE id = ANY($1)",
        [successIds]
      );
    }

    if (failedIds.length > 0) {
      await client.query(
        "UPDATE registrations SET status = 'rejected', processed_at = NOW() WHERE id = ANY($1)",
        [failedIds]
      );
    }

    await client.query(
      "UPDATE subjects SET is_processed = true WHERE id = $1",
      [subjectId]
    );

    await client.query("COMMIT"); 

    return Response.json({ 
      success: true, 
      message: `ประมวลผลวิชา ${subject_name} สำเร็จ`,
      summary: {
        total: allCandidates.length,
        success: successIds.length,
        failed: failedIds.length
      }
    });

  } catch (error) {
    await client.query("ROLLBACK"); 
    console.error("Processing Error:", error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  } finally {
    client.release(); 
  }
}