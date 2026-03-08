# GridFS Vault — File Uploader

A full-stack file storage web application built with **Node.js**, **Express**, and **MongoDB GridFS**.

## Features

- 📤 Drag & drop file upload
- 🗂️ Supports Images, PDFs, Docs, Videos, Audio, and ZIP files (up to 50MB)
- 🔍 Search and filter uploaded files by category
- 📥 Stream / download files directly from MongoDB
- 🗑️ Delete files from storage
- 🌑 Clean dark-themed UI

## Tech Stack

| Layer    | Technology              |
| -------- | ----------------------- |
| Backend  | Node.js + Express.js    |
| Database | MongoDB + GridFS        |
| Upload   | Multer (memory storage) |
| Frontend | HTML, CSS, Vanilla JS   |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) (local) or a [MongoDB Atlas](https://cloud.mongodb.com) account

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/ashvaniyadav22/File-Uploader.git
   cd File-Uploader
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Then edit `.env` with your MongoDB URI:

   ```
   MONGO_URI=mongodb://127.0.0.1:27017/gridfs_uploads
   PORT=5000
   ```

4. **Start the server**

   ```bash
   # Development (auto-restart)
   npm run dev

   # Production
   npm start
   ```

5. Open your browser at **http://localhost:5000**

## API Endpoints

| Method   | Endpoint              | Description            |
| -------- | --------------------- | ---------------------- |
| `POST`   | `/api/files/upload`   | Upload a file          |
| `GET`    | `/api/files`          | List all files         |
| `GET`    | `/api/files/:id`      | Stream / download file |
| `GET`    | `/api/files/:id/info` | Get file metadata      |
| `DELETE` | `/api/files/:id`      | Delete a file          |

## Project Structure

```
File-Uploader/
├── server.js          # Express app entry point
├── config/
│   └── multer.js      # Multer memory storage config
├── routes/
│   └── upload.js      # API route handlers
├── public/
│   ├── index.html     # Frontend UI
│   ├── style.css      # Styles
│   └── app.js         # Frontend JavaScript
├── .env.example       # Environment variable template
└── package.json       # Project metadata & scripts
```

## License

MIT
