import { z } from "zod";
import {pool} from './db';

// নিয়ম: সঠিক data দেখতে কেমন

const KVA_OPTIONS = {
  single: [5, 10, 15, 25, 37.5, 50, 75, 100, 167],
  three: [100, 200, 250],
};

const Transformer = z.object({
  serial: z.string().trim().min(1, "Input Serial Number"),
  kva: z.number().positive("kVA must be greater than 0"),
  phone: z.string().regex(/^01[3-9]\d{8}$/, "Phone number is not valid"),
  receivedDate: z.coerce
    .date({ error: "Please enter a valid date" })
    .refine((date) => date <= new Date(), "Date cannot be in the future")
    .default(() => new Date()),
  status: z.enum(["received", "repairing", "done"]).default("received"),
  phase: z.enum(["single", "three"]),
});

const input = {
  serial: "TR-101",
  kva: 300,
  phone: "01712345678",
  phase: "single",
  receivedDate: "2020-05-25",
};

// safeParse
// const result = Transformer.safeParse(input);
const ValidTransformer = Transformer.refine(
  async (data) => {
    const allowed = await pool.query("SELECT kva::float8 FROM kva_options WHERE phase = $1 AND is_active = true",
        ["three"]);
    return allowed.rows.map(t=> t.kva).includes(data.kva)
  },
  { message: "This KVA is not valid for the selected phase", path: ["kva"] },
);

const result2 = await ValidTransformer.safeParseAsync(input);

if (result2.success) {
  console.log("Save successfully", result2.data);
} else {
    for (const issue of result2.error.issues) {
      console.log(issue.path.join("."), "->", issue.message);
    }

}
