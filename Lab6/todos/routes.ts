import * as dao from "./dao";

export default function TodoRoutes(app: any) {
  app.get("/lab6/todos", async (req: any, res: any) => {
    if (String(req.query?.completed) === "true") {
      res.json(await dao.findCompletedTodos());
      return;
    }
    res.json(await dao.findAllTodos());
  });

  app.get("/lab6/todos/completed", async (_req: any, res: any) => {
    res.json(await dao.findCompletedTodos());
  });

  app.post("/lab6/todos", async (req: any, res: any) => {
    const title = req.body?.title ?? req.query?.title;
    if (!title) {
      res.status(400).json({ message: "title is required" });
      return;
    }
    const todo = await dao.createTodo(title);
    const completed = req.body?.completed;
    if (completed === true) {
      res.json(await dao.updateTodo(String(todo._id), { completed: true }));
      return;
    }
    res.json(todo);
  });

  app.put("/lab6/todos/:id", async (req: any, res: any) => {
    const { title, completed } = req.body ?? {};
    const updates: { title?: string; completed?: boolean } = {};
    if (title !== undefined) updates.title = title;
    if (completed !== undefined) updates.completed = completed;
    const todo = await dao.updateTodo(req.params.id, updates);
    if (!todo) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }
    res.json(todo);
  });

  app.delete("/lab6/todos/:id", async (req: any, res: any) => {
    const todo = await dao.deleteTodo(req.params.id);
    if (!todo) {
      res.status(404).json({ message: "Todo not found" });
      return;
    }
    res.json(todo);
  });
}
