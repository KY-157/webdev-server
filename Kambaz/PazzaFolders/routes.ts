import PazzaFoldersDao from "./dao";
import { INSTRUCTOR_ROLES } from "../Pazza/dao";

export default function PazzaFolderRoutes(app) {
    const dao = PazzaFoldersDao();

    const requireUser = (req, res, instructorOnly) => {
        const user = req.session["currentUser"];
        if (!user) {
            res.sendStatus(401);
            return null;
        }
        if (instructorOnly && !INSTRUCTOR_ROLES.includes(user.role)) {
            res.sendStatus(403);
            return null;
        }
        return user;
    };
    const validName = (raw, res) => {
        const name = (raw ?? "").trim();
        if (!name) {
            res.status(400).json({ message: "Folder name is required" });
            return null;
        }
        if (name.length > 50) {
            res.status(400).json({ message: "Folder name must be 50 characters or less" });
            return null;
        }
        return name;
    };
    const isDuplicate = async (courseId, name, exceptId = null) => {
        const folders = await dao.findFoldersForCourse(courseId);
        return folders.some(
            (f) => f._id !== exceptId && f.name.toLowerCase() === name.toLowerCase()
        );
    };
    const findFolders = async (req, res) => {
        if (!requireUser(req, res, false)) return;
        res.json(await dao.findFoldersForCourse(req.params.courseId));
    };
    const createFolder = async (req, res) => {
        if (!requireUser(req, res, true)) return;
        const name = validName(req.body.name, res);
        if (!name) return;
        if (await isDuplicate(req.params.courseId, name)) {
            res.status(409).json({ message: "A folder with that name already exists" });
            return;
        }
        res.json(await dao.createFolder(req.params.courseId, name));
    };
    const renameFolder = async (req, res) => {
        if (!requireUser(req, res, true)) return;
        const folder = await dao.findFolderById(req.params.folderId);
        if (!folder) {
            res.sendStatus(404);
            return;
        }
        const name = validName(req.body.name, res);
        if (!name) return;
        if (await isDuplicate(folder.course, name, folder._id)) {
            res.status(409).json({ message: "A folder with that name already exists" });
            return;
        }
        res.json(await dao.renameFolder(folder, name));
    };
    const deleteFolders = async (req, res) => {
        if (!requireUser(req, res, true)) return;
        const ids = Array.isArray(req.body.ids) ? req.body.ids : [];
        await dao.deleteFolders(req.params.courseId, ids);
        res.sendStatus(200);
    };
    app.get("/api/courses/:courseId/pazza/folders", findFolders);
    app.post("/api/courses/:courseId/pazza/folders", createFolder);
    app.post("/api/courses/:courseId/pazza/folders/delete", deleteFolders);
    app.put("/api/pazza/folders/:folderId", renameFolder);
}