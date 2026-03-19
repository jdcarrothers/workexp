const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const TODOS_FILE = path.join(__dirname, 'todos.json');

app.use(cors());
app.use(express.json());

if (!fs.existsSync(TODOS_FILE)) {
    fs.writeFileSync(TODOS_FILE, JSON.stringify([]));
}

app.get('/todos', (req, res) => {
    const todos = JSON.parse(fs.readFileSync(TODOS_FILE, 'utf8'));
    res.json(todos);
});

app.post('/todos', (req, res) => {
    const { text } = req.body;
    
    if (!text) {
        return res.status(400).json({ error: 'Text required' });
    }
    
    const todos = JSON.parse(fs.readFileSync(TODOS_FILE, 'utf8'));
    todos.push(text);
    fs.writeFileSync(TODOS_FILE, JSON.stringify(todos, null, 2));
    
    res.json({ success: true });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Todos stored in todos.json');
    console.log('Open todo.html in your browser');
});



//put > update record
//get > get record
//delete > delete record
//post > create 

//test