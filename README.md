# 📁 GridFS Vault — File Uploader

A full-stack file storage web application built with **Node.js**, **Express**, and **MongoDB GridFS**. Upload, view, search, download, and delete files through a clean dark-themed UI.

---

## 🖥️ Preview

> Upload files via drag & drop or file browser. Files are stored directly in MongoDB using GridFS.

---

## ✨ Features

- 📤 Drag & drop or browse to upload files
- 🖼️ Supports Images, PDFs, Docs, Videos, Audio, ZIP (up to **50MB**)
- 🔍 Search and filter files by category
- 📥 Stream / download files from MongoDB
- 🗑️ Delete files from storage
- 🌑 Dark-themed responsive UI

---

## 🛠️ Tech Stack

| Layer    | Technology              |
| -------- | ----------------------- |
| Backend  | Node.js + Express.js    |
| Database | MongoDB + GridFS        |
| Upload   | Multer (memory storage) |
| Frontend | HTML, CSS, Vanilla JS   |

---

## 📦 Prerequisites

Before running this project, make sure you have the following installed:

- ✅ [Node.js](https://nodejs.org/) (v18 or higher)
- ✅ [MongoDB Community Server](https://www.mongodb.com/try/download/community) (local) **OR** a [MongoDB Atlas](https://cloud.mongodb.com) account (cloud)
- ✅ [Git](https://git-scm.com/)

---

## 🚀 How to Run the Project

### Step 1 — Clone the Repository

```bash
git clone https://github.com/ashvaniyadav22/File-Uploader.git
cd File-Uploader
```

---

### Step 2 — Install Dependencies

```bash
npm install
```

This installs all required packages like Express, Mongoose, Multer, etc.

---

### Step 3 — Set Up Environment Variables

Create a `.env` file in the root of the project:

```bash
cp .env.example .env
```

Then open `.env` and set your MongoDB connection string:

```env
# For Local MongoDB
MONGO_URI=mongodb://127.0.0.1:27017/gridfs_uploads

# Server Port
PORT=5000
```

> 💡 **Using MongoDB Atlas (Cloud)?** Replace `MONGO_URI` with your Atlas connection string:
>
> ```
> MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/gridfs_uploads
> ```

---

### Step 4 — Start MongoDB (Local Only)

If you're using **local MongoDB**, make sure it is running before starting the server.

**On Windows:**

```powershell
net start MongoDB
```

**On macOS/Linux:**

```bash
sudo systemctl start mongod
# OR
mongod --dbpath /data/db
```

> ✅ Skip this step if you're using MongoDB Atlas.

---

### Step 5 — Start the Server

**Development mode** (auto-restarts on file changes):

```bash
npm run dev
```

**Production mode:**

```bash
npm start
```

You should see:

```
🚀 Server running on http://localhost:5000
✅ MongoDB Connected to GridFS
```

---

### Step 6 — Open in Browser

Go to:

```
http://localhost:5000
```

You're ready to upload files! 🎉

---

## 📂 Project Structure

```
File-Uploader/
├── server.js            # Express app — entry point
├── config/
│   └── multer.js        # Multer memory storage configuration
├── routes/
│   └── upload.js        # API route handlers
├── public/
│   ├── index.html       # Frontend UI
│   ├── style.css        # Stylesheet
│   └── app.js           # Frontend JavaScript
├── .env                 # Your environment variables (not pushed to GitHub)
├── .env.example         # Template for environment variables
├── .gitignore           # Files excluded from GitHub
└── package.json         # Project scripts and dependencies
```

---

## 🌐 API Endpoints

| Method   | Endpoint              | Description              |
| -------- | --------------------- | ------------------------ |
| `POST`   | `/api/files/upload`   | Upload a file            |
| `GET`    | `/api/files`          | List all uploaded files  |
| `GET`    | `/api/files/:id`      | Stream / download a file |
| `GET`    | `/api/files/:id/info` | Get file metadata        |
| `DELETE` | `/api/files/:id`      | Delete a file            |

---

## ⚠️ Common Issues

| Problem                    | Solution                                                     |
| -------------------------- | ------------------------------------------------------------ |
| `MongoDB connection error` | Make sure MongoDB service is running (`net start MongoDB`)   |
| `EADDRINUSE: port 5000`    | Another process is using port 5000. Change `PORT` in `.env`  |
| `File type not allowed`    | Only Images, PDFs, Docs, Videos, Audio, and ZIP are accepted |
| `File too large`           | Maximum file size is 50MB                                    |

---

## 📄 License

MIT — feel free to use and modify this project.
