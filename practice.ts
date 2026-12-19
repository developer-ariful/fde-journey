import {z} from 'zod';



console.log(typeof "200.00");
console.log(typeof 200);
console.log(200 === "200.00");
console.log(["100.00", "200.00", "250.00"].includes(200));
console.log([100, 200, 250].includes(200));

const Name = z.string().refine(async (value) => {
  await new Promise((r) => setTimeout(r, 500));
  return value !== "admin";
}, "This name is not allowed");

const r1 = await Name.safeParseAsync("karim");
const r2 = await Name.safeParseAsync("admin");

console.log(r1.success, r2.success)