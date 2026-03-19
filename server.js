// ============================================================================
// TODO LIST API SERVER
// ============================================================================
// This is a simple REST API server that stores a list of todo items in a JSON file.
// It provides endpoints to fetch all todos and create new ones.
// The data persists between server restarts because it's saved to disk.

// ============================================================================
// DEPENDENCIES
// ============================================================================

// Express: A minimal web framework for Node.js that handles HTTP requests/responses
const express = require('express');

// CORS: Cross-Origin Resource Sharing middleware
// Allows your frontend (running on a different port or domain) to make requests to this API
// Without CORS, browsers block requests between different origins for security
const cors = require('cors');

// fs: Node.js built-in File System module
// Used to read and write files (in this case, our todos.json database)
const fs = require('fs');

// path: Node.js built-in module for handling file/directory paths
// Ensures file paths work correctly across different operating systems (Windows/Mac/Linux)
const path = require('path');

// ============================================================================
// SERVER CONFIGURATION
// ============================================================================

// Create an Express application instance
// This 'app' object is what we'll use to define routes and start the server
const app = express();

// Define which port the server will listen on
// Port 3000 is a common choice for local development
// The server will be accessible at http://localhost:3000
const PORT = 3000;

// Build the full path to our todos storage file
// __dirname is the directory where this script is located
// path.join safely combines the directory path with 'todos.json'
// This creates the full path like: /Users/yourname/project/todos.json
const TODOS_FILE = path.join(__dirname, 'todos.json');

// ============================================================================
// MIDDLEWARE SETUP
// ============================================================================
// Middleware functions run on every request before reaching your route handlers

// Enable CORS for all routes
// This allows requests from any origin (domain/port)
// In production, you'd restrict this to specific domains for security
app.use(cors());

// Parse incoming JSON request bodies
// When a client sends JSON data (like { "text": "Buy milk" }), 
// this middleware automatically parses it and makes it available in req.body
app.use(express.json());

// ============================================================================
// DATA INITIALIZATION
// ============================================================================

// Check if the todos.json file already exists
// This prevents overwriting existing data when the server restarts
if (!fs.existsSync(TODOS_FILE)) {
    // If the file doesn't exist, create it with an empty array
    // JSON.stringify([]) converts an empty JavaScript array to JSON format: "[]"
    // This ensures we always have a valid JSON file to read from
    fs.writeFileSync(TODOS_FILE, JSON.stringify([]));
}

// ============================================================================
// API ROUTES / ENDPOINTS
// ============================================================================

// ----------------------------------------------------------------------------
// GET /todos - Retrieve all todo items
// ----------------------------------------------------------------------------
// HTTP Method: GET (used for fetching/reading data)
// URL: http://localhost:3000/todos
// Response: JSON array of todo strings
app.get('/todos', (req, res) => {
    // Read the entire todos.json file as a UTF-8 encoded string
    // Parse the JSON string back into a JavaScript array
    const todos = JSON.parse(fs.readFileSync(TODOS_FILE, 'utf8'));
    
    // Send the array back to the client as JSON
    // Express automatically sets the Content-Type header to application/json
    res.json(todos);
});

// ----------------------------------------------------------------------------
// POST /todos - Create a new todo item
// ----------------------------------------------------------------------------
// HTTP Method: POST (used for creating new resources)
// URL: http://localhost:3000/todos
// Expected Body: { "text": "Your todo text here" }
// Response: { "success": true } or error message
app.post('/todos', (req, res) => {
    // Extract the 'text' property from the request body
    // Destructuring: const { text } = req.body is equivalent to const text = req.body.text
    const { text } = req.body;
    
    // Validation: Check if text was provided
    // Without this, someone could send an empty request and corrupt the data
    if (!text) {
        // Return a 400 Bad Request status with an error message
        // The 'return' is important - it stops the function from continuing
        return res.status(400).json({ error: 'Text required' });
    }
    
    // Read the current todos from the file
    const todos = JSON.parse(fs.readFileSync(TODOS_FILE, 'utf8'));
    
    // Add the new todo text to the end of the array
    todos.push(text);
    
    // Write the updated array back to the file
    // JSON.stringify converts the JavaScript array to a JSON string
    // The 'null, 2' parameters format the JSON with 2-space indentation for readability
    // Without formatting, everything would be on one line
    fs.writeFileSync(TODOS_FILE, JSON.stringify(todos, null, 2));
    
    // Send a success response back to the client
    res.json({ success: true });
});

// ============================================================================
// START THE SERVER
// ============================================================================

// Tell Express to start listening for HTTP requests on the specified port
// The callback function runs once the server successfully starts
app.listen(PORT, () => {
    // Log helpful information to the console
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Todos stored in todos.json');
    console.log('Open todo.html in your browser');
});

// ============================================================================
// HTTP METHODS REFERENCE (for future expansion)
// ============================================================================
// GET    - Retrieve/read records (already implemented)
// POST   - Create new records (already implemented)
// PUT    - Update/replace entire records (not yet implemented)
// PATCH  - Update specific fields of a record (not yet implemented)
// DELETE - Remove records (not yet implemented)

// Example of how to add DELETE functionality:
// app.delete('/todos/:index', (req, res) => {
//     const index = parseInt(req.params.index);
//     const todos = JSON.parse(fs.readFileSync(TODOS_FILE, 'utf8'));
//     todos.splice(index, 1); // Remove item at index
//     fs.writeFileSync(TODOS_FILE, JSON.stringify(todos, null, 2));
//     res.json({ success: true });
// });
