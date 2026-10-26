import { DatabaseSync } from 'node:sqlite';

function transaction(db, operation) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = operation();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function openClient(file) {
  const db = new DatabaseSync(file);
  db.exec(`
    CREATE TABLE IF NOT EXISTS drafts (id TEXT PRIMARY KEY, content TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS outbox (
      id TEXT PRIMARY KEY, answer_id TEXT NOT NULL, base INTEGER NOT NULL, content TEXT NOT NULL
    );
  `);
  return {
    save(id, answerId, base, content) {
      transaction(db, () => {
        db.prepare('INSERT OR REPLACE INTO drafts VALUES (?, ?)').run(answerId, content);
        db.prepare('INSERT INTO outbox VALUES (?, ?, ?, ?)').run(id, answerId, base, content);
      });
    },
    pending(id) { return db.prepare('SELECT * FROM outbox WHERE id = ?').get(id); },
    acknowledge(id) { db.prepare('DELETE FROM outbox WHERE id = ?').run(id); },
    close() { db.close(); }
  };
}

export function openServer(file) {
  const db = new DatabaseSync(file);
  db.exec(`
    CREATE TABLE IF NOT EXISTS answers (id TEXT PRIMARY KEY, revision INTEGER NOT NULL, content TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS operations (
      id TEXT PRIMARY KEY, answer_id TEXT NOT NULL, base INTEGER NOT NULL,
      content TEXT NOT NULL, revision INTEGER NOT NULL
    );
  `);
  return {
    apply(op) {
      return transaction(db, () => {
        const prior = db.prepare('SELECT * FROM operations WHERE id = ?').get(op.id);
        if (prior) {
          if (prior.answer_id !== op.answer_id || prior.base !== op.base || prior.content !== op.content) {
            throw new Error('Operation ID reused');
          }
          return { revision: prior.revision, duplicate: true };
        }
        const answer = db.prepare('SELECT revision FROM answers WHERE id = ?').get(op.answer_id);
        const current = answer?.revision ?? 0;
        if (current !== op.base) throw new Error('Revision conflict');
        const revision = current + 1;
        db.prepare('INSERT OR REPLACE INTO answers VALUES (?, ?, ?)').run(op.answer_id, revision, op.content);
        db.prepare('INSERT INTO operations VALUES (?, ?, ?, ?, ?)').run(op.id, op.answer_id, op.base, op.content, revision);
        return { revision, duplicate: false };
      });
    },
    count() { return db.prepare('SELECT count(*) AS total FROM operations').get().total; },
    close() { db.close(); }
  };
}
