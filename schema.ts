import {  z } from "zod";
import { pool } from "./db";

type Phase = "single" | "three";

// ১. ফর্মের আকার যাচাই (database লাগে না)
const Transformer = z.object({
  serial: z.string().trim().min(1, "Serial is required"),
  kva: z.number().positive("kVA must be greater than 0"),
  phase: z.enum(["single", "three"]),
  phone: z.string().regex(/^01[3-9]\d{8}$/, "Phone number is not valid"),
  receivedDate: z.coerce
    .date({ error: "Please enter a valid date" })
    .refine((date) => date <= new Date(), "Date cannot be in the future")
    .default(() => new Date()),
  status: z.enum(["received", "repairing", "done"]).default("received"),
});

// ২. Database থেকে বৈধ kVA-র তালিকা (একমাত্র জায়গা যেখানে query আছে)
async function getAllowedKva(phase: Phase): Promise<number[]> {
  console.log("DB Query is running", phase);
  const res = await pool.query(
    "SELECT kva::float8 FROM kva_options WHERE phase = $1 AND is_active = true",
    [phase],
  );

  return res.rows.map((row) => row.kva);
}

// ৩. ফর্মের kVA তালিকায় আছে কি না মেলানো
async function validTransformer(input: unknown) {
  const basic = Transformer.safeParse(input);
  if (!basic.success) return basic;

  const allowed = await getAllowedKva(basic.data.phase);
  if (!allowed.includes(basic.data.kva)) {
    return {
      success: false as const,
      error: {
        issues: [
          {
            path: ["kva"],
            message: "This KVA is not valid for the selected phase",
          },
        ],
      },
    };
  }

  return basic;
}

export { validTransformer, getAllowedKva };
