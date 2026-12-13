import client from '../client.js'
import express from 'express'
import grpc from '@grpc/grpc-js'

const router = express.Router()

// Query params can arrive as arrays (?types=a&types=b); calling .split on an
// array threw inside the handler and took the whole Express process down.
const asString = (value) => (Array.isArray(value) ? value.join(',') : typeof value === 'string' ? value : '');

router.get('/questions', async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const search = asString(req.query.search);
    const typesParam = asString(req.query.types);
    const types = typesParam ? typesParam.split(',').filter(Boolean) : [];

    client.getQuestions({ page, limit, search, types }, (err, data) => {
        if (err) {
            console.error(err);
            return res.status(err.code === grpc.status.UNAVAILABLE ? 503 : 500).send({
                msg: "gRPC error",
                details: err.message,
            });
        } else {
            res.status(200).json({
                error: false,
                total: data.total,
                page: data.page,
                limit: data.limit,
                questions: data.questions,
            });
        }
    });
});

export default router;
