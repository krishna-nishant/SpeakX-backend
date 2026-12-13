import express from 'express';
import dotenv from 'dotenv';
import questionRoutes from './routes/route.js';
import cors from 'cors';

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.json({ name: "SpeakX backend", endpoints: ["/api/questions", "/health"] });
});

app.get("/health", (req, res) => {
    res.json({ ok: true });
});

app.use("/api", questionRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Express server is running on port ${PORT}`);
});
