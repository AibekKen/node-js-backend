const db = require('../config/db');

class Token {
  static async create(userId, refreshToken) {
    const [result] = await db.execute(
      'INSERT INTO tokens (user_id, refresh_token) VALUES (?, ?)',
      [userId, refreshToken]
    );
    return result;
  }

  static async find(userId, refreshToken) {
    const [rows] = await db.execute(
      'SELECT * FROM tokens WHERE user_id = ? AND refresh_token = ?',
      [userId, refreshToken]
    );
    return rows[0];
  }

  static async delete(userId, refreshToken) {
    const [result] = await db.execute(
      'DELETE FROM tokens WHERE user_id = ? AND refresh_token = ?',
      [userId, refreshToken]
    );
    return result;
  }
}

module.exports = Token;
