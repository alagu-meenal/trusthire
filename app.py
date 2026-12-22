import sqlite3
from contextlib import closing
from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request
from analyzer import analyze

load_dotenv()
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 100_000
DB = "trusthire.db"

def query(sql, args=()):
    with closing(sqlite3.connect(DB)) as con, con:
        con.row_factory = sqlite3.Row
        return [dict(r) for r in con.execute(sql, args).fetchall()]

query("""CREATE TABLE IF NOT EXISTS scans (id INTEGER PRIMARY KEY, company TEXT,
         score INTEGER, verdict TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP)""")

@app.get("/")
def home():
    return render_template("index.html")

@app.post("/api/analyze")
def api_analyze():
    data = request.get_json(silent=True) or {}
    f = {k: str(data.get(k, "")).strip() for k in ("text", "company", "email", "website")}
    if len(f["text"]) < 30:
        return jsonify(error="Paste at least 30 characters of the job message."), 400
    result = analyze(**f)
    query("INSERT INTO scans (company, score, verdict) VALUES (?,?,?)",
          (f["company"] or "Unknown company", result["score"], result["verdict"]))
    return jsonify(result)

@app.get("/api/history")
def history():
    return jsonify(query("SELECT company, score, verdict FROM scans ORDER BY id DESC LIMIT 8"))

if __name__ == "__main__":
    app.run(debug=True)
