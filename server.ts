import express, { NextFunction, Request, Response } from "express";
import { z } from "zod";

const app = express();
app.use(express.json());
const Schema = z.object({
  serial: z.string().min(1, "Serial is required"),
});

app.post("/transformers", (req, res) => {
    console.log(Schema.safeParse(req.body))
  const result = Schema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({ error: result.error.issues });
    return;
  }

  res.status(201).json({ data: result.data });
});

app.use((err: any, req: Request, res: Response, next: NextFunction)=>{
    if(err.type = "entity.parse.failed"){
        res.status(400).json({message: "Invalid JSON"});
        return;
    }
    next(err);
})

app.listen(3000, ()=> console.log("http://locahost:3000"))
