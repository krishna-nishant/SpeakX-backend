# SpeakX Backend

A Node.js backend service using Express.js and gRPC for handling question-related operations.

## Project Structure

```
├── proto/
│   └── question.proto
├── config/
│   └── dbConnection.js
├── models/
│   └── questions.js
├── routes/
│   └── route.js
├── index.js
├── server.js
├── client.js
└── .env
```

## Features

- REST API endpoints using Express.js
- gRPC server implementation for question services
- MongoDB integration
- Pagination and search functionality
- CORS enabled
- Environment variable configuration

## Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

## Installation

```bash
# Clone the repository
git clone https://github.com/krishna-nishant/SpeakX-backend.git

# Navigate to project directory
cd SpeakX-backend

# Install dependencies
npm install
```

## Environment Variables

Create a `.env` file in the root directory:

```plaintext
PORT=5000
GRPC_PORT=50051            # bare port, or a full address such as 0.0.0.0:50051
MONGODB_URI=your_mongodb_connection_string
```

`DB_USERNAME` and `DB_PASSWORD` are still read as a fallback for the original Atlas cluster when `MONGODB_URI` is not set.

## Running the Application

```bash
# Starts the gRPC server and the Express server together
npm start
```

If the database is unreachable the servers stay up, retry the connection every 30 seconds, and `/api/questions` returns `503` until it connects.

## API Endpoints

The REST API is available at `/api` with the following endpoints:
- GET `/api/questions` - Fetch questions with pagination and search (`page`, `limit` up to 50, `search`, `types` as a comma-separated list)
- GET `/health` - Liveness check

## gRPC Services

The gRPC server provides the following services:
- `getQuestions` - Retrieves paginated questions with search functionality

## Technical Details

**Express Server (index.js)**
- Handles HTTP requests
- Implements CORS
- Processes JSON and URL-encoded bodies

**gRPC Server (server.js)**
- Implements question service
- Supports pagination and search
- Configurable message size limits
- MongoDB integration

**gRPC Client (client.js)**
- Provides connection to gRPC server
- Configurable message size limits
- Environment-based port configuration

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request

