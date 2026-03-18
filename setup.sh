#!/bin/bash

DB_NAME="file_storage"
DB_USER="root"
DB_PASS="123456"

if command -v mysql &> /dev/null
then
    echo "Setting up MySQL database using 'mysql' client..."
    mysql -u$DB_USER -p$DB_PASS -e "CREATE DATABASE IF NOT EXISTS $DB_NAME;"
    mysql -u$DB_USER -p$DB_PASS $DB_NAME < init.sql
    RESULT=$?
else
    echo "The 'mysql' command was not found. Attempting to initialize the database using Node.js script..."
    echo "Installing project dependencies first (needed for Node.js DB initialization)..."
    npm install
    node init-db.js
    RESULT=$?
fi

if [ $RESULT -eq 0 ]; then
    echo "Database successfully initialized."
else
    echo "------------------------------------------------------------------"
    echo "CRITICAL ERROR: Database initialization failed."
    echo ""
    echo "Error Details:"
    if [ $RESULT -eq 1045 ] || [ $RESULT -eq 1 ]; then
        echo "⚠️ ACCESS DENIED: The password for user '$DB_USER' is incorrect."
        echo "Check your .env file and ensure DB_PASSWORD is correct."
    else
        echo "⚠️ CONNECTION REFUSED: MySQL may not be running or installed."
        echo "To fix this, please run these commands in your terminal:"
        echo "1. Install MySQL: brew install mysql"
        echo "2. Start MySQL:   brew services start mysql"
    fi
    echo ""
    echo "💡 PRO TIP: Use Docker to avoid setup issues!"
    echo "Just run: sh run-with-docker.sh"
    echo "------------------------------------------------------------------"
    exit 1
fi

if [ ! -d "node_modules" ]; then
    echo "Installing project dependencies..."
    npm install
fi

echo "Starting the server..."
npm run dev
