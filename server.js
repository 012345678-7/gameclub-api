const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

let users = [
  { id: 'super123', username: 'admin', password: '123456', nickname: '陈凡', role: 'superadmin', avatar: '/static/images/default_avatar.png', balance: 1000, points: 0, createTime: Date.now() }
];

let orders = [];
let rechargeOrders = [];

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  
  if (user) {
    res.json({ success: true, data: user });
  } else {
    res.json({ success: false, message: '用户名或密码错误' });
  }
});

app.post('/register', (req, res) => {
  const { username, password, nickname } = req.body;
  
  const existingUser = users.find(u => u.username === username);
  if (existingUser) {
    res.json({ success: false, message: '用户名已存在' });
    return;
  }

  const superAdminExists = users.some(u => u.role === 'superadmin');
  const role = superAdminExists ? 'user' : 'superadmin';

  const newUser = {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2, 9),
    username,
    password,
    nickname: nickname || username,
    role,
    avatar: '/static/images/default_avatar.png',
    balance: 0,
    points: 0,
    createTime: Date.now()
  };

  users.push(newUser);
  res.json({ success: true, data: newUser });
});

app.get('/orders', (req, res) => {
  const { userId } = req.query;
  if (userId) {
    res.json({ success: true, data: orders.filter(o => o.userId === userId) });
  } else {
    res.json({ success: true, data: orders });
  }
});

app.post('/orders', (req, res) => {
  const newOrder = {
    ...req.body,
    id: Date.now().toString(36) + Math.random().toString(36).substr(2, 9),
    createTime: Date.now()
  };
  orders.push(newOrder);
  res.json({ success: true, data: newOrder });
});

app.put('/orders/:id', (req, res) => {
  const { id } = req.params;
  const index = orders.findIndex(o => o.id === id);
  
  if (index !== -1) {
    orders[index] = { ...orders[index], ...req.body };
    res.json({ success: true });
  } else {
    res.json({ success: false, message: '订单不存在' });
  }
});

app.get('/users', (req, res) => {
  res.json({ success: true, data: users });
});

app.get('/', (req, res) => {
  res.send('Game Club API is running!');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
