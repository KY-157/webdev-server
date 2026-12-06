import PazzaDao, { INSTRUCTOR_ROLES } from "./dao";

export default function PazzaRoutes(app) {
    const dao = PazzaDao();

    const toClientPost = (post, userId) => {
        const { viewedBy = [], ...rest } = post;
        return {
            ...rest,
            viewCount: viewedBy.length,
            unread: !viewedBy.includes(userId),
        };
    };
    const findPosts = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        const posts = await dao.findPostsVisibleToUser(
            req.params.courseId,
            currentUser
        );
        res.json(posts.map((p) => toClientPost(p, currentUser._id)));
    };
    const createPost = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        const { type, summary, details, folders, visibility, toInstructors, visibleTo } =
            req.body;
        if (!summary?.trim() || summary.length > 100) {
            res.status(400).json({ message: "Summary is required (max 100 characters)" });
            return;
        }
        if (!details?.trim()) {
            res.status(400).json({ message: "Details are required" });
            return;
        }
        if (!Array.isArray(folders) || folders.length === 0) {
            res.status(400).json({ message: "Select at least one folder" });
            return;
        }
        const created = await dao.createPost({
            course: req.params.courseId,
            author: currentUser._id,
            authorName: `${currentUser.firstName} ${currentUser.lastName}`,
            authorRole: currentUser.role,
            type: type === "NOTE" ? "NOTE" : "QUESTION",
            summary: summary.trim(),
            details,
            folders,
            visibility: visibility === "USERS" ? "USERS" : "CLASS",
            toInstructors: !!toInstructors,
            visibleTo: Array.isArray(visibleTo) ? visibleTo : [],
            viewedBy: [currentUser._id], // authors have already "seen" their own post
        });
        res.json(toClientPost(created.toObject(), currentUser._id));
    };
    const recordView = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        await dao.recordView(req.params.postId, currentUser._id);
        res.sendStatus(200);
    };
    const canManage = (user, post) =>
        user._id === post.author || INSTRUCTOR_ROLES.includes(user.role);
    const updatePost = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        const post = await dao.findPostById(req.params.postId);
        if (!post) {
            res.sendStatus(404);
            return;
        }
        if (!canManage(currentUser, post)) {
            res.sendStatus(403);
            return;
        }
        const { summary, details, folders } = req.body;
        if (!summary?.trim() || summary.length > 100) {
            res.status(400).json({ message: "Summary is required (max 100 characters)" });
            return;
        }
        if (!details?.trim()) {
            res.status(400).json({ message: "Details are required" });
            return;
        }
        if (!Array.isArray(folders) || folders.length === 0) {
            res.status(400).json({ message: "Select at least one folder" });
            return;
        }
        const updated = await dao.updatePost(req.params.postId, {
            summary: summary.trim(),
            details,
            folders,
        });
        res.json(toClientPost(updated, currentUser._id));
    };
    const deletePost = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        const post = await dao.findPostById(req.params.postId);
        if (!post) {
            res.sendStatus(404);
            return;
        }
        if (!canManage(currentUser, post)) {
            res.sendStatus(403);
            return;
        }
        await dao.deletePost(req.params.postId);
        res.sendStatus(200);
    };
    const createAnswer = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        const { content } = req.body;
        if (!content?.trim()) {
            res.status(400).json({ message: "Answer is required" });
            return;
        }
        const updated = await dao.addAnswer(req.params.postId, {
            author: currentUser._id,
            authorName: `${currentUser.firstName} ${currentUser.lastName}`,
            authorRole: currentUser.role,
            content,
        });
        if (!updated) {
            res.sendStatus(404);
            return;
        }
        res.json(toClientPost(updated, currentUser._id));
    };
    const loadAnswerForEdit = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return null;
        }
        const post = await dao.findPostById(req.params.postId);
        const answer = post?.answers?.find((a) => a._id === req.params.answerId);
        if (!answer) {
            res.sendStatus(404);
            return null;
        }
        if (!INSTRUCTOR_ROLES.includes(currentUser.role) && answer.author !== currentUser._id) {
            res.sendStatus(403);
            return null;
        }
        return currentUser;
    };
    const updateAnswer = async (req, res) => {
        const currentUser = await loadAnswerForEdit(req, res);
        if (!currentUser) return;
        if (!req.body.content?.trim()) {
            res.status(400).json({ message: "Answer is required" });
            return;
        }
        const updated = await dao.updateAnswer(req.params.postId, req.params.answerId, req.nody.content);
        res.json(toClientPost(updated, currentUser._id));
    };
    const deleteAnswer = async (req, res) => {
        const currentUser = await loadAnswerForEdit(req, res);
        if (!currentUser) return;
        const updated = await dao.removeAnswer(req.params.postId, req.params.answerId);
        res.json(toClientPost(updated, currentUser._id));
    };
    const createFollowup = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        const { text, parentId } = req.body;
        if (!text?.trim()) {
            res.status(400).json({ message: "Text is required" });
            return;
        }
        const post = await dao.findPostById(req.params.postId);
        if (!post) {
            res.sendStatus(404);
            return;
        }
        if (parentId && !post.followups?.some((f) => f._id === parentId)) {
            res.status(400).json({ message: "Parent discussion not found" });
            return;
        }
        const updated = await dao.addFollowup(req.params.postId, {
            parentId: parentId || null,
            author: currentUser._id,
            authorName: `${currentUser.firstName} ${currentUser.lastName}`,
            authorRole: currentUser.role,
            text: text.trim(),
        });
        res.json(toClientPost(updated, currentUser._id));
    };
    const loadFollowupForEdit = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return null;
        }
        const post = await dao.findPostById(req.params.postId);
        const followup = post?.followups?.find((f) => f._id === req.params.followupId);
        if (!followup) {
            res.sendStatus(404);
            return null;
        }
        if (!INSTRUCTOR_ROLES.includes(currentUser.role) && followup.author !== currentUser._id) {
            res.sendStatus(403);
            return null;
        }
        return { currentUser, post };
    };
    const updateFollowup = async (req, res) => {
        const loaded = await loadFollowupForEdit(req, res);
        if (!loaded) return;
        if (!req.body.text?.trim()) {
            res.status(400).json({ message: "Text is required" });
            return;
        }
        const updated = await dao.updateFollowupText(
            req.params.postId,
            req.params.followupId,
            req.body.text.trim()
        );
        res.json(toClientPost(updated, loaded.currentUser._id));
    };
    const setResolved = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        const updated = await dao.setFollowupResolved(
            req.params.postId,
            req.params.followupId,
            !!req.body.resolved
        );
        if (!updated) {
            res.sendStatus(404);
            return;
        }
        res.json(toClientPost(updated, currentUser._id));
    };
    const deleteFollowup = async (req, res) => {
        const loaded = await loadFollowupForEdit(req, res);
        if (!loaded) return;
        const ids = [req.params.followupId];
        let added = true;
        while (added) {
            added = false;
            for (const f of loaded.post.followups) {
                if (f.parentId && ids.includes(f.parentId) && !ids.includes(f._id)) {
                    ids.push(f._id);
                    added = true;
                }
            }
        }
        const updated = await dao.removeFollowups(req.params.postId, ids);
        res.json(toClientPost(updated, loaded.currentUser._id));
    };
    app.post("/api/pazza/posts/:postId/followups", createFollowup);
    app.put("/api/pazza/posts/:postId/followups/:followupId", updateFollowup);
    app.put("/api/pazza/posts/:postId/followups/:followupId/resolved", setResolved);
    app.delete("/api/pazza/posts/:postId/followups/:followupId", deleteFollowup);
    app.post("/api/pazza/posts/:postId/answers", createAnswer);
    app.put("/api/pazza/posts/:postId/answers/:answerId", updateAnswer);
    app.delete("/api/pazza/posts/:postId/answers/:answerId", deleteAnswer);
    app.put("/api/pazza/posts/:postId", updatePost);
    app.delete("/api/pazza/posts/:postId", deletePost);
    app.get("/api/courses/:courseId/pazza/posts", findPosts);
    app.post("/api/courses/:courseId/pazza/posts", createPost);
    app.post("/api/pazza/posts/:postId/view", recordView);
}