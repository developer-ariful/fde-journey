import { pool } from "./db";

async function getAllowedKva(phase: "single" | "three"): Promise<number[]>{

    const res = await pool.query(
        "SELECT kva::float8 FROM kva_options WHERE phase = $1 AND is_active = true",
        [phase]
    );

    return res.rows.map(trans=> trans.kva)
}
const list = await getAllowedKva('three');
console.log(list);
console.log(list.includes(200));
console.log(list.includes(37.5))
await pool.end();
