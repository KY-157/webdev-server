import model from "./model";
import { v4 as uuidv4 } from "uuid";

export const INSTRUCTOR_ROLES = ["FACULTY", "TA", "ADMIN"];

export default function PazzaDao() {
    // Posts this user is allowed to see in a course: class-wide, authored by them,
    // sent to them, or sent to instructors (if they are one).
    function findPostsVisibleToUser(courseId, user) {
        const conditions: any[] = [
            { visibility: "CLASS" },
            { author: user._id },
            { visibleTo: user._id },
        ];
        if (INSTRUCTOR_ROLES.includes(user.role)) {
            conditions.push({ toInstructors: true });
        }
        return model
            .find({ course: courseId, $or: conditions })
            .sort({ createdAt: -1 })
            .lean();
    }
    function createPost(post) {
        return model.create({ ...post, _id: uuidv4() });
    }
    // $addToSet keeps one entry per user, so views are unique per person.
    function recordView(postId, userId) {
        return model.updateOne({ _id: postId }, { $addToSet: { viewedBy: userId } });
    }
    function findPostById(postId) {
        return model.findById(postId).lean();
    }
    function updatePost(postId, updates) {
        return model
            .findOneAndUpdate({ _id: postId }, { $set: updates }, { new: true })
            .lean();
    }
    function deletePost(postId) {
        return model.deleteOne({ _id: postId });
    }
        function addAnswer(postId, answer) {
        const now = new Date();
        return model
            .findOneAndUpdate(
                { _id: postId, type: "QUESTION" },
                { $push: { answers: { ...answer, _id: uuidv4(), createdAt: now, updatedAt: now } } },
                { new: true }
            )
            .lean();
    }
    function updateAnswer(postId, answerId, content) {
        return model
            .findOneAndUpdate(
                { _id: postId, "answers._id": answerId },
                { $set: { "answers.$.content": content, "answers.$.updatedAt": new Date() } },
                { new: true }
            )
            .lean();
    }
    function removeAnswer(postId, answerId) {
        return model
            .findOneAndUpdate({ _id: postId }, { $pull: { answers: { _id: answerId } } }, { new: true })
            .lean();
    }
    function addFollowup(postId, followup) {
        const now = new Date();
        return model
            .findOneAndUpdate(
                { _id: postId },
                {
                    $push: {
                        followups: { ...followup, _id: uuidv4(), resolved: false, createdAt: now, updatedAt: now },
                    },
                },
                { new: true }
            )
            .lean();
    }
    function updateFollowupText(postId, followupId, text) {
        return model
            .findOneAndUpdate(
                { _id: postId, "followups._id": followupId },
                { $set: { "followups.$.text": text, "followups.$.updatedAt": new Date() } },
                { new: true }
            )
            .lean();
    }
    function setFollowupResolved(postId, followupId, resolved) {
        return model
            .findOneAndUpdate(
                { _id: postId, "followups._id": followupId },
                { $set: { "followups.$.resolved": resolved } },
                { new: true }
            )
            .lean();
    }
    function removeFollowups(postId, followupIds) {
        return model
            .findOneAndUpdate(
                { _id: postId },
                { $pull: { followups: { _id: { $in: followupIds } } } },
                { new: true }
            )
            .lean();
    }
    return { findPostsVisibleToUser, createPost, recordView, findPostById, updatePost, 
        deletePost, addAnswer, updateAnswer, removeAnswer, addFollowup, updateFollowupText,
        setFollowupResolved, removeFollowups, };
}