import mongoose from "mongoose";
import schema from "./schema";
const model = mongoose.model("PazzaFolderModel", schema);
export default model;