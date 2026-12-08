import os, sqlite3
from flask import Flask, jsonify, render_template, request
app=Flask(__name__)
DB=os.getenv("DB_PATH","todo.db")
def conn():
 c=sqlite3.connect(DB); c.row_factory=sqlite3.Row; return c
os.makedirs(os.path.dirname(DB) or ".",exist_ok=True)
with conn() as c: c.execute("CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY,title TEXT NOT NULL,done INTEGER DEFAULT 0)")
@app.get("/")
def home(): return render_template("index.html")
@app.get("/api/tasks")
def get_tasks():
 with conn() as c: rows=c.execute("SELECT * FROM tasks ORDER BY id DESC").fetchall()
 return jsonify([dict(x) for x in rows])
@app.post("/api/tasks")
def add():
 title=((request.get_json() or {}).get("title") or "").strip()
 if not title or len(title)>180: return jsonify(error="Task must be 1–180 characters"),400
 with conn() as c:
  cur=c.execute("INSERT INTO tasks(title) VALUES(?)",(title,)); row=c.execute("SELECT * FROM tasks WHERE id=?",(cur.lastrowid,)).fetchone()
 return jsonify(dict(row)),201
@app.patch("/api/tasks/<int:i>")
def edit(i):
 d=request.get_json() or {}
 with conn() as c:
  old=c.execute("SELECT * FROM tasks WHERE id=?",(i,)).fetchone()
  if not old: return jsonify(error="Task not found"),404
  title=(d.get("title",old["title"]) or "").strip()
  if not title or len(title)>180: return jsonify(error="Invalid task title"),400
  done=int(bool(d.get("done",old["done"])))
  c.execute("UPDATE tasks SET title=?,done=? WHERE id=?",(title,done,i))
  row=c.execute("SELECT * FROM tasks WHERE id=?",(i,)).fetchone()
 return jsonify(dict(row))
@app.delete("/api/tasks/<int:i>")
def remove(i):
 with conn() as c: cur=c.execute("DELETE FROM tasks WHERE id=?",(i,))
 if not cur.rowcount: return jsonify(error="Task not found"),404
 return jsonify(message="Deleted")
@app.get("/health")
def health(): return jsonify(status="ok")

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)