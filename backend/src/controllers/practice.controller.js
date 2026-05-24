import { createPracticeWorkflow } from "../service/practice.service.js";

export async function createPracticeController(req, res) {
  const result = await createPracticeWorkflow(req.body?.message);
  res.status(201).json(result);
}
