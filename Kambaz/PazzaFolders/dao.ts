import model from "./model";
import postModel from "../Pazza/model";
import { v4 as uuidv4 } from "uuid";

export const DEFAULT_FOLDERS = [
    "hw1", "hw2", "hw3", "hw4", "hw5", "hw6",
    "project", "exam", "logistics", "other", "office_hours",
];

export default function PazzaFoldersDao() {
    async function findFoldersForCourse(courseId) {
        let folders = await model.find({ course: courseId }).sort({ position: 1 }).lean();
        if (folders.length === 0) {
            try {
                await model.insertMany(
                    DEFAULT_FOLDERS.map((name, i) => ({
                        _id: `${courseId}-${name}`,
                        course: courseId,
                        name,
                        position: i,
                    })),
                    { ordered: false }
                );
            } catch {
            }
            folders = await model.find({ course: courseId }).sort({ position: 1 }).lean();
        }
        return folders;
    }
    function findFolderById(folderId) {
        return model.findById(folderId).lean();
    }
    async function createFolder(courseId, name) {
        const last = await model.findOne({ course: courseId }).sort({ position: -1 }).lean();
        return model.create({
            _id: uuidv4(),
            course: courseId,
            name,
            position: (last?.position ?? -1) + 1,
        });
    }
    async function renameFolder(folder, name) {
        const updated = await model
            .findOneAndUpdate({ _id: folder._id }, { $set: { name } }, { new: true })
            .lean();
        await postModel.updateMany(
            { course: folder.course, folders: folder.name },
            { $set: { "folders.$[f]": name } },
            { arrayFilters: [{ f: folder.name }] }
        );
        return updated;
    }
    async function deleteFolders(courseId, ids) {
        const doomed = await model.find({ _id: { $in: ids }, course: courseId }).lean();
        const names = doomed.map((f) => f.name);
        await model.deleteMany({ _id: { $in: doomed.map((f) => f._id) } });
        await postModel.updateMany(
            { course: courseId },
            { $pull: { folders: { $in: names } } }
        );
    }
    return { findFoldersForCourse, findFolderById, createFolder, renameFolder, deleteFolders };
}