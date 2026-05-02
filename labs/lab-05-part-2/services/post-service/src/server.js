const express = require("express");
const { createClient } = require("redis");

const db = require("./db");

const app = express();
app.use(express.json());

const redisUrl = process.env.REDIS_URL || "redis://redis:6379";
const commentServiceUrl = process.env.COMMENT_SERVICE_URL || "http://comment-service:3002";

const redisPublisher = createClient({ url: redisUrl });
redisPublisher.on("error", (err) => {
  console.error("[post-service] Redis error", err.message);
});

async function ensureRedis() {
  if (!redisPublisher.isOpen) {
    await redisPublisher.connect();
  }
}

function toPost(row) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    author: row.author,
    tags: JSON.parse(row.tags),
    published: Boolean(row.published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "post-service" });
});

app.post("/posts", async (req, res, next) => {
  try {
    const { title, content, author, tags = [] } = req.body;

    if (!title || !content || !author || !Array.isArray(tags)) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Некоректні дані поста" } });
    }

    const now = new Date().toISOString();
    const created = await db.run(
      `INSERT INTO posts (title, content, author, tags, published, created_at, updated_at)
       VALUES (?, ?, ?, ?, 0, ?, ?)`,
      [title, content, author, JSON.stringify(tags), now, now],
    );

    const post = await db.get("SELECT * FROM posts WHERE id = ?", [created.lastID]);
    return res.status(201).json({ data: toPost(post) });
  } catch (error) {
    return next(error);
  }
});

app.get("/posts", async (req, res, next) => {
  try {
    const { author, tag } = req.query;
    const conditions = [];
    const params = [];

    if (typeof author === "string" && author.trim()) {
      conditions.push("author = ?");
      params.push(author.trim());
    }

    let rows = await db.all(
      `SELECT * FROM posts ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""} ORDER BY id DESC`,
      params,
    );

    if (typeof tag === "string" && tag.trim()) {
      rows = rows.filter((row) => {
        const tags = JSON.parse(row.tags);
        return tags.includes(tag.trim());
      });
    }

    return res.json({ data: rows.map(toPost) });
  } catch (error) {
    return next(error);
  }
});

app.get("/posts/:id", async (req, res, next) => {
  try {
    const post = await db.get("SELECT * FROM posts WHERE id = ?", [Number(req.params.id)]);
    if (!post) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Post not found" } });
    }

    return res.json({ data: toPost(post) });
  } catch (error) {
    return next(error);
  }
});

app.put("/posts/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { title, content, author, tags = [] } = req.body;

    if (!title || !content || !author || !Array.isArray(tags)) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Некоректні дані поста" } });
    }

    const updated = await db.run(
      "UPDATE posts SET title = ?, content = ?, author = ?, tags = ?, updated_at = ? WHERE id = ?",
      [title, content, author, JSON.stringify(tags), new Date().toISOString(), id],
    );

    if (updated.changes === 0) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Post not found" } });
    }

    const post = await db.get("SELECT * FROM posts WHERE id = ?", [id]);
    return res.json({ data: toPost(post) });
  } catch (error) {
    return next(error);
  }
});

app.delete("/posts/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const existing = await db.get("SELECT id FROM posts WHERE id = ?", [id]);
    if (!existing) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Post not found" } });
    }

    await db.run("DELETE FROM posts WHERE id = ?", [id]);

    await ensureRedis();
    await redisPublisher.publish("post.deleted", JSON.stringify({ postId: id }));

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

app.post("/posts/:id/publish", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const updated = await db.run(
      "UPDATE posts SET published = 1, updated_at = ? WHERE id = ?",
      [new Date().toISOString(), id],
    );

    if (updated.changes === 0) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Post not found" } });
    }

    const post = await db.get("SELECT * FROM posts WHERE id = ?", [id]);
    return res.json({ data: toPost(post) });
  } catch (error) {
    return next(error);
  }
});

app.get("/posts/:id/comment-count", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const post = await db.get("SELECT id FROM posts WHERE id = ?", [id]);

    if (!post) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Post not found" } });
    }

    const response = await fetch(`${commentServiceUrl}/comments/count?postId=${id}`);
    const payload = await response.json();

    if (!response.ok) {
      return res.status(502).json({ error: { code: "UPSTREAM_ERROR", message: payload?.error?.message || "Comment service error" } });
    }

    return res.json({ data: { postId: id, commentCount: payload.data.count } });
  } catch (error) {
    return next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error("[post-service]", error);
  res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Внутрішня помилка" } });
});

const port = Number(process.env.PORT || 3001);
app.listen(port, () => {
  console.log(`[post-service] running on ${port}`);
});
