const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const authRoutes = require('./src/routes/authRoutes');
const fileRoutes = require('./src/routes/fileRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // CORS для доступа с любого домена
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Убедимся, что папка uploads существует
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Routes
app.use('/', authRoutes);
app.use('/file', fileRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
