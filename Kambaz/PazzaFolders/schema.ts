import mongoose from "mongoose";

const folderSchema = new mongoose.Schema(
    {
        _id: String,
        course: { type: String, ref: "CourseModel" },
        name: { type: String, required: true },
        position: Number,
    },
    { collection: "pazzaFolders" }
);

export default folderSchema;