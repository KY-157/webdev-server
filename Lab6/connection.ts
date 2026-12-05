import mongoose from "mongoose";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];

export default function ConnectionRoutes(app) {
    app.get("/lab6/status", (_req, res) => {
        const state = mongoose.connection.readyState;
        const configured = Boolean(process.env.DATABASE_CONNECTION_STRING);
        const status: Record<string, unknown> = {
            ok: true,
            mongo: state === 1,
            readyState: state,
            database: mongoose.connection.name || null,
        };
        if (!configured) {
            status.note = "DATABASE_CONNECTION_STRING not set";
        }
        res.json(status);
    });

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
