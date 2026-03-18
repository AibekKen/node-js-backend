const db = require('../config/db');

class File {
  static async create(name, extension, mimeType, size, filePath) {
    const [result] = await db.execute(
      'INSERT INTO files (name, extension, mime_type, size, path, upload_date) VALUES (?, ?, ?, ?, ?, NOW())',
      [name, extension, mimeType, size, filePath]
    );
    return result.insertId;
  }

  static async list(limit, offset) {
    const [rows] = await db.execute(
      'SELECT id, name, extension, mime_type, size, upload_date FROM files LIMIT ? OFFSET ?',
      [limit, offset]
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.execute('SELECT * FROM files WHERE id = ?', [id]);
    return rows[0];
  }

  static async delete(id) {
    const [result] = await db.execute('DELETE FROM files WHERE id = ?', [id]);
    return result;
  }

  static async update(id, name, extension, mimeType, size, filePath) {
    const [result] = await db.execute(
      'UPDATE files SET name = ?, extension = ?, mime_type = ?, size = ?, path = ?, upload_date = NOW() WHERE id = ?',
      [name, extension, mimeType, size, filePath, id]
    );
    return result;
  }
}

module.exports = File;
