import mongoose from "mongoose";
import * as dao from "./dao";

const toBool = (v: any) => (typeof v === "string" ? v === "true" : Boolean(v));

const safe =
  (fn: (req: any, res: any) => Promise<void>) => async (req: any, res: any) => {
    try {
      await fn(req, res);
    } catch (e: any) {
      res.status(500).json({ message: e?.message ?? "Server error" });
    }
  };

export default function TodoRoutes(app: any) {
  app.get(
    "/lab6/todos",
    safe(async (req, res) => {
      if (String(req.query?.completed) === "true") {
        res.json(await dao.findCompletedTodos());
        return;
      }
      res.json(await dao.findAllTodos());
    })
  );

  app.get(
    "/lab6/todos/completed",
    safe(async (_req, res) => {
      res.json(await dao.findCompletedTodos());
    })
  );

  app.post(
    "/lab6/todos",
    safe(async (req, res) => {
      const title = req.body?.title ?? req.query?.title;
      if (!title) {
        res.status(400).json({ message: "title is required" });
        return;
      }
      const todo = await dao.createTodo(String(title));
      if (req.body?.completed !== undefined && toBool(req.body.completed)) {
        res.json(await dao.updateTodo(String(todo._id), { completed: true }));
        return;
      }
      res.json(todo);
    })
  );

  app.get(
    "/lab6/todos/:id",
    safe(async (req, res) => {
      if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(404).json({ message: "Todo not found" });
        return;
      }
      const todo = await dao.findTodoById(req.params.id);
      if (!todo) {
        res.status(404).json({ message: "Todo not found" });
        return;
      }
      res.json(todo);
    })
  );

  app.put(
    "/lab6/todos/:id",
    safe(async (req, res) => {
      if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(404).json({ message: "Todo not found" });
        return;
      }
      const { title, completed } = req.body ?? {};
      const updates: { title?: string; completed?: boolean } = {};
      if (title !== undefined) updates.title = String(title);
      if (completed !== undefined) updates.completed = toBool(completed);
      const todo = await dao.updateTodo(req.params.id, updates);
      if (!todo) {
        res.status(404).json({ message: "Todo not found" });
        return;
      }
      res.json(todo);
    })
  );

  app.delete(
    "/lab6/todos/:id",
    safe(async (req, res) => {
      if (!mongoose.isValidObjectId(req.params.id)) {
        res.status(404).json({ message: "Todo not found" });
        return;
      }
      const todo = await dao.deleteTodo(req.params.id);
      if (!todo) {
        res.status(404).json({ message: "Todo not found" });
        return;
      }
      res.json(todo);
    })
  );
}
