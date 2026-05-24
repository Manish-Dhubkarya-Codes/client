# Setup Guide — Student Management System

This guide walks you through setting up the project from scratch on a Windows machine, including MongoDB Atlas configuration, environment variable setup, package installation, and running the application.

---

## Prerequisites

Make sure the following tools are installed before you begin.

| Tool | Minimum Version | Download |
|------|----------------|----------|
| Node.js | v18.0.0 | https://nodejs.org — choose the LTS version |
| npm | v9.0.0 | Comes automatically with Node.js |
| Git | Any recent version | https://git-scm.com |
| VS Code | Any recent version | https://code.visualstudio.com |

To check if they are already installed, open Command Prompt and run:

```cmd
node -v
npm -v
git --version
```

If you see a version number for each, you are good to go. If any command fails, install that tool first before continuing.

---

## Step 1 — Extract the Project

1. Download the project zip file
2. Right-click the zip file and select "Extract All"
3. Extract it to a location of your choice, for example:

```
D:\My_Major_Projects\task-react-node-typescript\
```

After extraction you should see this folder structure:

```
task-react-node-typescript\
    client\
    server\
    README.md
    SETUP.md
```

---

## Step 2 — MongoDB Atlas Setup

This project uses MongoDB Atlas, which is a free cloud-hosted database. You do not need to install anything locally for the database.

### Create an account

1. Go to https://www.mongodb.com/atlas
2. Click "Try Free"
3. Sign up using your email or Google account

### Create a free cluster

1. After logging in, click "Build a Database"
2. Select the "M0 FREE" tier — this is free forever and sufficient for development
3. Choose AWS as the cloud provider
4. Select the region closest to you (for India, choose Mumbai)
5. Leave the cluster name as "Cluster0"
6. Click "Create Deployment"

### Create a database user

When the "Connect to Cluster0" dialog appears:

1. Make sure "Username and Password" is selected
2. Enter a username, for example: studentAdmin
3. Click "Autogenerate Secure Password"
4. Copy the generated password immediately and save it somewhere — you will not be able to see it again
5. Click "Create Database User"

### Allow network access

1. In the left sidebar, click "Network Access"
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" — this sets the IP to 0.0.0.0/0 which is fine for development
4. Click "Confirm"
5. Wait about 30 seconds for the status to change from "Pending" to "Active"

### Get your connection string

1. In the left sidebar, click "Database"
2. Click the "Connect" button next to Cluster0
3. Click "Drivers"
4. Set Driver to "Node.js" and Version to "5.5 or later"
5. Copy the connection string shown. It will look like this:

```
mongodb+srv://studentAdmin:<password>@cluster0.abc12de.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
```

6. Replace `<password>` with the password you saved earlier
7. Add the database name `student_management` before the question mark, like this:

```
mongodb+srv://studentAdmin:YourActualPassword@cluster0.abc12de.mongodb.net/student_management?retryWrites=true&w=majority&appName=Cluster0
```

Keep this connection string ready. You will paste it into the server environment file in the next step.

Note: The `student_management` database and the `students` collection inside it are created automatically by the application when you register the first student. You do not need to create them manually in Atlas.

---

## Step 3 — Configure Environment Files

Both the backend and frontend require environment files to be filled in before running.

### Backend environment file — server/.env

Open the file `server\.env` in VS Code. It will look like this:

```
PORT=3000

MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/student_management?retryWrites=true&w=majority

BACKEND_ENCRYPTION_KEY=B@ckend$3cr3tK3y#2024!AES256Bit!!

FRONTEND_ENCRYPTION_KEY=Fr0ntend$ecr3tK3y@2024
```

Replace only the MONGODB_URI line with your actual connection string from Step 2. The result should look like:

```
PORT=3000

MONGODB_URI=mongodb+srv://studentAdmin:YourActualPassword@cluster0.abc12de.mongodb.net/student_management?retryWrites=true&w=majority&appName=Cluster0

BACKEND_ENCRYPTION_KEY=B@ckend$3cr3tK3y#2024!AES256Bit!!

FRONTEND_ENCRYPTION_KEY=Fr0ntend$ecr3tK3y@2024
```

Save the file.

### Frontend environment file — client/.env

Open the file `client\.env` in VS Code. It should already contain:

```
VITE_FRONTEND_ENCRYPTION_KEY=Fr0ntend$ecr3tK3y@2024

VITE_API_BASE_URL=http://localhost:3000/api
```

No changes are needed here as long as you kept the default port (3000) and encryption key. Save the file if you made any edits.

Important: The value of VITE_FRONTEND_ENCRYPTION_KEY in client/.env must always match the value of FRONTEND_ENCRYPTION_KEY in server/.env. If you change one, change the other.

---

## Step 4 — Install Backend Packages

Open a Command Prompt window and navigate to the server folder:

```cmd
cd D:\My_Major_Projects\task-react-node-typescript\task-react-node-typescript\server
```

Run the following command to install all required packages at once:

```cmd
npm install
```

This will install the following packages automatically based on the package.json file:

**Production dependencies — these run in the application**

```cmd
npm install express mongoose cors dotenv mongodb
```

| Package | What it does |
|---------|-------------|
| express | Web framework that handles HTTP requests and routing |
| mongoose | Connects to MongoDB and provides the schema and model layer |
| cors | Allows the frontend on port 5173 to communicate with the backend on port 3000 |
| dotenv | Loads the variables from the .env file into the application |
| mongodb | MongoDB driver, used internally by Mongoose |

**Development dependencies — these are only used during development**

```cmd
npm install --save-dev typescript ts-node nodemon @types/node @types/express @types/cors
```

| Package | What it does |
|---------|-------------|
| typescript | The TypeScript compiler |
| ts-node | Runs TypeScript files directly without a separate compile step |
| nodemon | Watches the src folder and restarts the server automatically when you save a file |
| @types/node | TypeScript type definitions for Node.js built-in modules |
| @types/express | TypeScript type definitions for Express |
| @types/cors | TypeScript type definitions for the cors package |

After running `npm install`, verify that a `node_modules` folder has been created inside the `server` folder.

---

## Step 5 — Install Frontend Packages

Open a second Command Prompt window and navigate to the client folder:

```cmd
cd D:\My_Major_Projects\task-react-node-typescript\task-react-node-typescript\client
```

Run the following command to install all required packages at once:

```cmd
npm install
```

This will install the following packages automatically based on the package.json file:

**Production dependencies — these are included in the final build**

```cmd
npm install react react-dom react-router-dom axios crypto-js
```

| Package | What it does |
|---------|-------------|
| react | The core React library for building the UI |
| react-dom | Renders React components into the browser DOM |
| react-router-dom | Handles client-side routing and navigation |
| axios | Makes HTTP requests to the backend API |
| crypto-js | Provides AES-256 and SHA-256 encryption and hashing in the browser |

**Development dependencies — these are only used during development and build**

```cmd
npm install --save-dev vite @vitejs/plugin-react typescript @types/react @types/react-dom @types/crypto-js
```

| Package | What it does |
|---------|-------------|
| vite | Development server and production build tool |
| @vitejs/plugin-react | Adds React support to Vite including JSX transformation |
| typescript | The TypeScript compiler |
| @types/react | TypeScript type definitions for React |
| @types/react-dom | TypeScript type definitions for ReactDOM |
| @types/crypto-js | TypeScript type definitions for CryptoJS |

After running `npm install`, verify that a `node_modules` folder has been created inside the `client` folder.

---

## Step 6 — Run the Application

You need two Command Prompt windows open at the same time — one for the backend and one for the frontend.

### Start the backend (Window 1 — server folder)

```cmd
npm run dev
```

You should see output similar to this:

```
[nodemon] starting `ts-node --transpile-only src/server.ts`
Connecting to MongoDB Atlas...
MongoDB Atlas connected  database: "student_management"
Collections are created automatically by Mongoose on first write

Server running at http://localhost:3000
API Base:     http://localhost:3000/api
Health check: http://localhost:3000/health
Encryption:   AES-256-CBC, 2 levels active
```

Nodemon watches the `src` folder. Any time you save a `.ts` file, the server restarts automatically. You do not need to stop and restart it manually.

### Start the frontend (Window 2 — client folder)

```cmd
npm run dev
```

You should see output similar to this:

```
  VITE v5.x.x  ready in xxx ms

  Local:   http://localhost:5173/
  Network: use --host to expose
```

Open your browser and go to http://localhost:5173

---

## Step 7 — First Time Use

When you open the app for the first time, you will see a login screen with two tabs: Login and Register.

1. Click the "Register" tab
2. Fill in all the fields: Full Name, Email, Phone Number, Date of Birth, Gender, Address, Course Enrolled, and Password
   - Password must be at least 8 characters and include at least one uppercase letter, one lowercase letter, and one number
3. Click "Register Account"
4. The form will save the data to MongoDB Atlas (encrypted twice) and switch you to the Login tab automatically
5. Enter the same email and password you just registered with
6. Click "Sign In"
7. You are now on the dashboard where you can view, edit, and delete students

---

## Step 8 — Verify Data in MongoDB Atlas

After registering your first student, you can confirm the data was saved correctly:

1. Go to https://cloud.mongodb.com and log in
2. Click your cluster, then click "Browse Collections"
3. Navigate to the `student_management` database and open the `students` collection
4. You should see a document where every field contains encrypted text, for example:

```
fullName:      "dd52f65abf112f48f...:U2FsdGVkX1+KLmno..."
email:         "82824a6fa2e7ebe2...:Xk9mPqrsTuvWxyz..."
emailHash:     "c6cc1a2b36617967..."
passwordHash:  "e3b0c44298fc1c14..."
```

This is the expected result. The encrypted values confirm that both encryption levels are working correctly.

---

## Available Scripts

### Backend — server folder

| Command | What it does |
|---------|-------------|
| npm run dev | Starts the server with Nodemon. Auto-restarts on file changes. Use this during development. |
| npm run build | Compiles TypeScript to JavaScript in the dist folder |
| npm start | Builds the project and then starts the compiled server. Use this for production. |

### Frontend — client folder

| Command | What it does |
|---------|-------------|
| npm run dev | Starts the Vite development server at http://localhost:5173 |
| npm run build | Compiles and bundles the app for production into the dist folder |
| npm run preview | Serves the production build locally for testing before deploying |

---

## Troubleshooting

| Problem | Likely Cause | Solution |
|---------|-------------|---------|
| Cannot find module dist/server.js | You ran npm start without building, or the dist folder is missing | Use npm run dev during development instead |
| MongoServerError: Authentication failed | The username or password in MONGODB_URI is wrong | Open server/.env and double-check the MONGODB_URI value |
| MongoNetworkError: connection timed out | Your IP is not whitelisted in Atlas | Go to Atlas, open Network Access, and add 0.0.0.0/0 |
| 401 Unauthorized on login | No student is registered yet, or wrong credentials | Use the Register tab first to create an account |
| 409 Conflict: Student already exists | The email is already registered | Use a different email or log in with the existing account |
| CORS error in browser console | Backend is not running, or it is on the wrong port | Make sure the backend is running on port 3000 |
| Port 3000 already in use | Another process is using port 3000 | Run `npx kill-port 3000` in a new terminal window |
| Port 5173 already in use | Another Vite instance is still running | Run `npx kill-port 5173` in a new terminal window |
| Register tab not visible | The old App.tsx file is still in place | Replace client/src/App.tsx with the latest version from this project |
| npm install fails with engine errors | Node.js version is too old | Download Node.js v18 or later from nodejs.org and reinstall |

---

## Port Reference

| Service | Port | Address |
|---------|------|---------|
| Backend (Express) | 3000 | http://localhost:3000 |
| Frontend (Vite) | 5173 | http://localhost:5173 |
| MongoDB | Cloud | No local port required |

---

## Security Notes

- Never commit the .env files to Git. Both server/.env and client/.env are listed in .gitignore.
- The BACKEND_ENCRYPTION_KEY is the only way to decrypt data stored in MongoDB. If you lose it, the data cannot be recovered.
- The VITE_FRONTEND_ENCRYPTION_KEY and FRONTEND_ENCRYPTION_KEY must always have the same value. If they differ, login and data display will break.
- For production deployment, restrict MongoDB Atlas network access to your server's specific IP address instead of allowing all IPs.
