const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initializeDatabase() {
  const config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '123456',
  };

  const dbName = process.env.DB_NAME || 'file_storage';
  let connection;

  try {
    // 1. Connect without database to create it
    console.log(`Connecting to MySQL as ${config.user} at ${config.host}:3306...`);
    connection = await mysql.createConnection(config);

    // 2. Create database if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    console.log(`Database '${dbName}' ensured.`);
    await connection.end();

    // 3. Connect to the specific database
    connection = await mysql.createConnection({ ...config, database: dbName, multipleStatements: true });

    // 4. Read and execute init.sql
    const sqlPath = path.join(__dirname, 'init.sql');
    if (fs.existsSync(sqlPath)) {
      const sql = fs.readFileSync(sqlPath, 'utf8');
      console.log('Initializing tables from init.sql...');
      await connection.query(sql);
      console.log('Tables initialized successfully.');
    } else {
      console.warn('init.sql not found, skipping table initialization.');
    }

  } catch (error) {
    console.error('\n' + '='.repeat(60));
    console.error('ERROR DURING DATABASE INITIALIZATION:');
    
    if (error.code === 'ECONNREFUSED') {
      console.error(`Could not connect to MySQL at ${config.host}:3306.`);
      console.error('\nPOSSIBLE REASONS & SOLUTIONS:');
      console.error('1. MySQL is NOT INSTALLED:');
      console.error('   - Install with: brew install mysql');
      console.error('2. MySQL is NOT RUNNING:');
      console.error('   - Start it with: brew services start mysql');
      console.error('3. MySQL is running on a DIFFERENT PORT:');
      console.error('   - Check your MySQL config and update DB_HOST in .env if needed.');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error(`Access denied for user '${config.user}'.`);
      console.error('\nSOLUTION:');
      console.error('Check DB_USER and DB_PASSWORD in your .env file.');
      console.error(`Current env: DB_USER=${config.user}, DB_PASSWORD=${'*'.repeat(config.password.length)}`);
    } else {
      console.error('Unexpected Error:', error.message);
    }
    console.error('='.repeat(60) + '\n');
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

initializeDatabase();
