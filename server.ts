import express, { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { ValidTransformer, getAllowedKva } from "./schema";

const app = express();
app.use(express.json());

app.post("/transformers", async(req, res) => {
  try{
    const result = await ValidTransformer.safeParseAsync(req.body);

    if(!result.success){
      res.status(400).json({errors: result.error.issues});
      return;
    }

    res.status(201).json({data: result.data});
  }catch(err){
    console.error(err);
    res.status(500).json({message: "Server error"});
  }
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if ((err.type = "entity.parse.failed")) {
    res.status(400).json({ message: "Invalid JSON" });
    return;
  }
  next(err);
});

app.listen(3000, () => console.log("http://locahost:3000"));
