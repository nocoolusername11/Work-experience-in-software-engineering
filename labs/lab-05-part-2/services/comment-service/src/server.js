const express = require("express");
const { createClient } = require("redis");

const db = require("./db");

const app = express();
app.use(express.json());

const redisUrl = process.env.REDIS_URL || "redis://redis:6379";
const subscriber = createClient({ url: redisUrl });
subscriber.on("error", (err) => {
  console.error("[comment-service] Redis error", err.message);
});

function toComment(row) {
  return {
    id: row.id,
    postId: row.post_id,
    content: row.content,
    authorId: row.author_id,
    createdAt: row.created_at,
  };
}

async function subscribeToEvents() {
  if (!subscriber.isOpen) {
    await subscriber.connect();
  }

  await subscriber.subscribe("post.deleted", async (message) => {
    try {
      const payload = JSON.parse(message);
      const postId = Number(payload.postId);
      await db.run("DELETE FROM comments WHERE post_id = ?", [postId]);
      console.log(`[comment-service] removed comments for deleted post ${postId}`);
    } catch (error) {
      console.error("[comment-service] event handling error", error);
    }
  });
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "comment-service" });
});

app.post("/comments", async (req, res, next) => {
  try {
    const { postId, content, authorId } = req.body;

    if (!Number.isInteger(postId) || postId <= 0 || !content || !authorId) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Некоректні дані коментаря" } });
    }

    const created = await db.run(
      "INSERT INTO comments (post_id, content, author_id, created_at) VALUES (?, ?, ?, ?)",
      [postId, content, authorId, new Date().toISOString()],
    );

    const comment = await db.get("SELECT * FROM comments WHERE id = ?", [created.lastID]);
    return res.status(201).json({ data: toComment(comment) });
  } catch (error) {
    return next(error);
  }
});

app.get("/comments", async (req, res, next) => {
  try {
    const postId = Number(req.query.postId);

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "postId має бути числом" } });
    }

    const comments = await db.all("SELECT * FROM comments WHERE post_id = ? ORDER BY id", [postId]);
    return res.json({ data: comments.map(toComment) });
  } catch (error) {
    return next(error);
  }
});

app.get("/comments/count", async (req, res, next) => {
  try {
    const postId = Number(req.query.postId);

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "postId має бути числом" } });
    }

    const row = await db.get("SELECT COUNT(*) AS count FROM comments WHERE post_id = ?", [postId]);
    return res.json({ data: { postId, count: Number(row.count) } });
  } catch (error) {
    return next(error);
  }
});

app.delete("/comments/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const deleted = await db.run("DELETE FROM comments WHERE id = ?", [id]);

    if (deleted.changes === 0) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Comment not found" } });
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error("[comment-service]", error);
  res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Внутрішня помилка" } });
});

const port = Number(process.env.PORT || 3002);
subscribeToEvents()
  .then(() => {
    app.listen(port, () => {
      console.log(`[comment-service] running on ${port}`);
    });
  })
  .catch((error) => {
    console.error("[comment-service] failed to start", error);
    process.exit(1);
  });
