import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
    {
        _id: String,
        author: { type: String, ref: "UserModel" },
        authorName: String,
        authorRole: String,
        content: String,
    },
    { timestamps: true }
);

const followupSchema = new mongoose.Schema(
    {
        _id: String,
        parentId: { type: String, default: null },
        author: { type: String, ref: "UserModel" },
        authorName: String,
        authorRole: String,
        text: String,
        resolved: { type: Boolean, default: false },
    },
    { timestamps: true }
);

const postSchema = new mongoose.Schema(
    {
        _id: String,
        course: { type: String, ref: "CourseModel" },
        author: { type: String, ref: "UserModel" },
        authorName: String,
        authorRole: String,
        type: { type: String, enum: ["QUESTION", "NOTE"], default: "QUESTION" },
        summary: { type: String, required: true, maxlength: 100 },
        details: { type: String, required: true },
        folders: [String],
        visibility: { type: String, enum: ["CLASS", "USERS"], default: "CLASS" },
        toInstructors: { type: Boolean, default: false },
        visibleTo: [String],
        viewedBy: [String],
        answers: [answerSchema],
        followups: [followupSchema],
    },
    { collection: "pazza", timestamps: true }
);

export default postSchema;