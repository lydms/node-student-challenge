require('dotenv').config();
const http = require('http');
const fs = require('fs');
const path = require('path');
const querystring = require('querystring');
const students = require('./Data/students');
const { formatDate } = require('./utils/functions');

const HOST = process.env.APP_HOST || 'localhost';
const PORT = process.env.APP_PORT || 3000;

function renderHomePage(res) {
    fs.readFile(path.join(__dirname, 'view/home.html'), (err, data) => {
        if (err) { res.writeHead(500); res.end('Erreur serveur'); return; }
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data);
    });
}

function renderUsersPage(res) {
    fs.readFile(path.join(__dirname, 'view/users.html'), 'utf8', (err, data) => {
        if (err) { res.writeHead(500); res.end('Erreur serveur'); return; }

        let studentList = '';
        students.forEach((s, i) => {
            studentList += `<li>${s.name} ${formatDate(s.birth)} 
                <a href="/edit/${i}">[modifier]</a> 
                <a href="/delete/${i}">[X]</a></li>`;
        });

        data = data.replace('{{STUDENTS}}', studentList);
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data);
    });
}

const server = http.createServer((req, res) => {
    if (req.method === 'GET') {
        if (req.url === '/') renderHomePage(res);
        else if (req.url === '/users') renderUsersPage(res);
        else if (req.url.startsWith('/delete/')) {
            const index = parseInt(req.url.split('/')[2]);
            if (!isNaN(index)) students.splice(index, 1);
            res.writeHead(302, { Location: '/users' });
            res.end();
        } else if (req.url.startsWith('/edit/')) {
            const index = parseInt(req.url.split('/')[2]);
            if (!isNaN(index)) {
                const s = students[index];
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(`
                    <form action="/edit/${index}" method="POST">
                        Name: <input name="name" value="${s.name}" /><br>
                        Birth: <input type="date" name="birth" value="${s.birth}" /><br>
                        <button type="submit">Modifier</button>
                    </form>
                `);
            }
        } else if (req.url.startsWith('/css/')) {
            const filePath = path.join(__dirname, 'assets', req.url);
            fs.readFile(filePath, (err, data) => {
                if (err) { res.writeHead(404); res.end(); return; }
                res.writeHead(200, { 'Content-Type': 'text/css' });
                res.end(data);
            });
        }
    } else if (req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            const data = querystring.parse(body);
            if (req.url === '/add') {
                students.push({ name: data.name, birth: data.birth });
                res.writeHead(302, { Location: '/users' });
                res.end();
            } else if (req.url.startsWith('/edit/')) {
                const index = parseInt(req.url.split('/')[2]);
                if (!isNaN(index)) {
                    students[index] = { name: data.name, birth: data.birth };
                    res.writeHead(302, { Location: '/users' });
                    res.end();
                }
            }
        });
    }
});

server.listen(PORT, HOST, () => {
    console.log(`Server running at http://${HOST}:${PORT}/`);
});
