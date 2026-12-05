import model from "./model";
import { v4 as uuidv4 } from "uuid";
export default function AssignmentsDao() {
    const findAssignmentsForCourse = (courseId) => {
        return model.find({ course: courseId })
    };
    const createAssignment = (assignment) => {
        const created = { ...assignment, _id: uuidv4() };
        return model.create(created);
    };
    const updateAssignment = (assignmentId, updates) => {
        return model.updateOne({ _id: assignmentId }, { $set: updates });
    };
    const deleteAssignment = (assignmentId) => {
        return model.deleteOne({ _id: assignmentId });
    };
    return {
        findAssignmentsForCourse,
        createAssignment,
        updateAssignment,
        deleteAssignment,
    };
}