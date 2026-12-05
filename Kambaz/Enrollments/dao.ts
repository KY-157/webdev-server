import model from "./model";
import { v4 as uuidv4 } from "uuid";
export default function EnrollmentsDao() {
    function findEnrollmentsForUser(userId) {
        return model.find({ user: userId });
    }
    function enrollUserInCourse(userId, courseId) {
        return model.create({
            user: userId,
            course: courseId,
            _id: `${userId}-${courseId}`,
        });
    }
    function unenrollUserFromCourse(user, course) {
        return model.deleteOne({ user, course });
    }
    function unenrollAllUsersFromCourse(courseId) {
        return model.deleteMany({ course: courseId });
    }
    async function findCoursesForUser(userId) {
        const enrollments = await model.find({ user: userId }).populate("course");
        return enrollments.map((enrollment) => enrollment.course);
    }
    async function findUsersForCourse(courseId) {
        const enrollments = await model.find({ course: courseId }).populate("user");
        return enrollments.map((enrollment) => enrollment.user);
    }
    return { findEnrollmentsForUser, enrollUserInCourse, unenrollUserFromCourse, unenrollAllUsersFromCourse, findCoursesForUser, findUsersForCourse, }
}