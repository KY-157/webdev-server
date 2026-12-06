import express from "express";
import mongoose from "mongoose";
import Hello from "./Hello";
import Lab5 from "./Lab5";
import cors from "cors";
import UserRoutes from "./Kambaz/Users/routes";
import CourseRoutes from "./Kambaz/Courses/routes";
import ModuleRoutes from "./Kambaz/Modules/routes";
import AssignmentRoutes from "./Kambaz/Assignments/routes";
import EnrollmentRoutes from "./Kambaz/Enrollments/routes";
import "dotenv/config";
import session from "express-session";
import ConnectionRoutes from "./Lab6/connection";
import TodoRoutes from "./Lab6/todos/routes";
import PazzaRoutes from "./Kambaz/Pazza/routes";
import PazzaFolderRoutes from "./Kambaz/PazzaFolders/routes";

const CONNECTION_STRING = 
    process.env.DATABASE_CONNECTION_STRING ||
    "mongodb://127.0.0.1:27017/kambaz";
await mongoose.connect(CONNECTION_STRING);

const app = express();
app.use(cors({
    credentials: true,
    origin: process.env.CLIENT_URL || "http://localhost:3000",
}));
const sessionOptions: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "kambaz",
    resave: false,
    saveUninitialized: false,
};
if (process.env.SERVER_ENV !== "development") {
    sessionOptions.proxy = true;
    sessionOptions.cookie = {
        sameSite: "none",
        secure: true,
    };
}
app.use(session(sessionOptions));
app.use(express.json());
UserRoutes(app);
CourseRoutes(app);
ModuleRoutes(app);
AssignmentRoutes(app);
EnrollmentRoutes(app);
PazzaRoutes(app);
PazzaFolderRoutes(app);
Lab5(app);
ConnectionRoutes(app);
TodoRoutes(app);
Hello(app);
app.listen(process.env.PORT || 4000);