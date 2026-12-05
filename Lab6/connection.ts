import mongoose from "mongoose";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];

export default function ConnectionRoutes(app) {
    app.get("/lab6/connection-status", (_req, res) => {
        const state = mongoose.connection.readyState;
        const label = STATES[state] ?? "unknown";
        res.send(
            state === 1
                ? `Connected to MongoDB database "${mongoose.connection.name}".`
                : `MongoDB is ${label}.`
        );
    });
}
