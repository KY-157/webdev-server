import EnrollmentsDao from "./dao";
export default function EnrollmentRoutes(app) {
    const dao = EnrollmentsDao(); 
    const resolveUserId = (req) => {
        let { userId } = req.params;
        if (userId === "current") {
            const currentUser = req.session["currentUser"];
            if (!currentUser) return null;
            userId = currentUser._id;
        }
        return userId;
    };
    const findEnrollmentsForUser = (req, res) => {
        const userId = resolveUserId(req);
        if (!userId) {
            res.sendStatus(401);
            return;
        }
        res.json(dao.findEnrollmentsForUser(userId));
    };
    const enrollUserInCourse = (req, res) => {
        const userId = resolveUserId(req);
        if (!userId) {
            res.sendStatus(401);
            return;
        }
        const enrollment = dao.enrollUserInCourse(userId, req.params.courseId);
        res.json(enrollment);
    };
    const unenrollUserFromCourse = async (req, res) => {
        const userId = resolveUserId(req);
        if (!userId) {
            res.sendStatus(401);
            return;
        }
        const removed = await dao.unenrollUserFromCourse(userId, req.params.courseId);
        res.sendStatus(removed ? 200 : 404);
    };
    app.get("/api/users/:userId/enrollments", findEnrollmentsForUser);
    app.post("/api/users/:userId/enrollments/:courseId", enrollUserInCourse);
    app.delete("/api/users/:userId/enrollments/:courseId", unenrollUserFromCourse);
}