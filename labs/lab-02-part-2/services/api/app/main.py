from __future__ import annotations

import json
import os
from datetime import datetime

import pika
import psycopg2
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://media_user:media_pass@postgres:5432/media_db")
RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "rabbitmq")
RABBITMQ_USER = os.getenv("RABBITMQ_USER", "media")
RABBITMQ_PASSWORD = os.getenv("RABBITMQ_PASSWORD", "media_pass")
RABBITMQ_QUEUE = os.getenv("RABBITMQ_QUEUE", "media.jobs")

app = FastAPI(title="Media API", version="1.0.0")


class MediaCreateRequest(BaseModel):
    file_name: str = Field(min_length=1)
    content_type: str = Field(default="image/jpeg")
    size_bytes: int = Field(gt=0)
    storage_path: str = Field(min_length=1)


class MediaResponse(BaseModel):
    id: int
    file_name: str
    content_type: str
    size_bytes: int
    storage_path: str
    status: str
    created_at: datetime


def db_connection():
    return psycopg2.connect(DATABASE_URL)


def publish_job(payload: dict) -> None:
    credentials = pika.PlainCredentials(RABBITMQ_USER, RABBITMQ_PASSWORD)
    params = pika.ConnectionParameters(host=RABBITMQ_HOST, credentials=credentials)

    with pika.BlockingConnection(params) as connection:
        channel = connection.channel()
        channel.queue_declare(queue=RABBITMQ_QUEUE, durable=True)
        channel.basic_publish(
            exchange="",
            routing_key=RABBITMQ_QUEUE,
            body=json.dumps(payload).encode("utf-8"),
            properties=pika.BasicProperties(delivery_mode=2),
        )


@app.get("/health")
def health() -> dict:
    try:
        with db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1")
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=503, detail=f"DB unavailable: {exc}")

    try:
        credentials = pika.PlainCredentials(RABBITMQ_USER, RABBITMQ_PASSWORD)
        params = pika.ConnectionParameters(host=RABBITMQ_HOST, credentials=credentials)
        with pika.BlockingConnection(params):
            pass
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=503, detail=f"RabbitMQ unavailable: {exc}")

    return {"status": "ok"}


@app.post("/media", response_model=MediaResponse)
def create_media(payload: MediaCreateRequest) -> MediaResponse:
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO media_files (file_name, content_type, size_bytes, storage_path, status)
                VALUES (%s, %s, %s, %s, %s)
                RETURNING id, file_name, content_type, size_bytes, storage_path, status, created_at
                """,
                (payload.file_name, payload.content_type, payload.size_bytes, payload.storage_path, "uploaded"),
            )
            row = cur.fetchone()
        conn.commit()

    media = MediaResponse(
        id=row[0],
        file_name=row[1],
        content_type=row[2],
        size_bytes=row[3],
        storage_path=row[4],
        status=row[5],
        created_at=row[6],
    )

    publish_job({"media_id": media.id, "storage_path": media.storage_path})
    return media


@app.get("/media/{media_id}", response_model=MediaResponse)
def get_media(media_id: int) -> MediaResponse:
    with db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, file_name, content_type, size_bytes, storage_path, status, created_at
                FROM media_files
                WHERE id = %s
                """,
                (media_id,),
            )
            row = cur.fetchone()

    if not row:
        raise HTTPException(status_code=404, detail="Media not found")

    return MediaResponse(
        id=row[0],
        file_name=row[1],
        content_type=row[2],
        size_bytes=row[3],
        storage_path=row[4],
        status=row[5],
        created_at=row[6],
    )
