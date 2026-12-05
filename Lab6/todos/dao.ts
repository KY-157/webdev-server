import model from "./model";

export const findAllTodos = () => model.find();
export const findTodoById = (id: string) => model.findById(id);
export const findCompletedTodos = () => model.find({ completed: true });
export const createTodo = (title: string) =>
  model.create({ title, completed: false });
export const updateTodo = (id: string, updates: { title?: string; completed?: boolean }) =>
  model.findByIdAndUpdate(id, { $set: updates }, { new: true });
export const deleteTodo = (id: string) => model.findByIdAndDelete(id);
