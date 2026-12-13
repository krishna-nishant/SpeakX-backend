const PROTO_PATH = "./proto/question.proto";

import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';
import dotenv from 'dotenv';
import connectDB, { isDBConnected } from './config/dbConnection.js';
import Question from './models/questions.js';
import { grpcBindAddress } from './grpcAddress.js';

const MAX_LIMIT = 50;
const MAX_SEARCH_LENGTH = 100;

// Search text comes from the user: escape it so it is matched literally.
// Unescaped input like "c++" or "(" throws, and crafted patterns can hang the DB (ReDoS).
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

dotenv.config();
connectDB();

async function main() {
    const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
        keepCase: true,
        longs: String,
        enums: String,
        arrays: true,
        defaults: true,
        oneofs: true,
    });

    const questionProto = grpc.loadPackageDefinition(packageDefinition);
    const server = new grpc.Server({
        'grpc.max_receive_message_length': 20000000,
        'grpc.max_send_message_length': 20000000
    });

    
    server.addService(questionProto.QuestionService.service, {
        getQuestions: async (call, callback) => {
            console.log("getQuestions called");
            try {
                if (!isDBConnected()) {
                    return callback({ code: grpc.status.UNAVAILABLE, details: "Database is not connected" });
                }

                const { search = "", types = [] } = call.request;
                const page = Math.max(1, call.request.page || 1);
                const limit = Math.min(MAX_LIMIT, Math.max(1, call.request.limit || 5));
                const skip = (page - 1) * limit;
            
                const query = {
                    title: new RegExp(escapeRegex(String(search).slice(0, MAX_SEARCH_LENGTH)), 'i')
                };
                
                if (types.length > 0) {
                    query.type = { $in: types };
                }
                
                const questions = await Question.find(query)
                    .skip(skip)
                    .limit(limit);
                
                const total = await Question.countDocuments(query);
                                
                callback(null, {
                    questions,
                    total,
                    page,
                    limit
                });
            } catch (err) {
                console.error("Error in getQuestions:", err);
                callback(err, null);
            }
        },
    });

    server.bindAsync(grpcBindAddress, grpc.ServerCredentials.createInsecure(), (err, bindPort) => {
        if (err) {
            console.error(`Server failed to bind: ${err.message}`);
            return;
        }
        console.log(`Server is running on port ${bindPort}`);
    });
}

main();
