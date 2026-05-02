from __future__ import annotations

import json
import os
import time

import pika
import psycopg2

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://media_user:media_pass@postgres:5432/media_db")
RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "rabbitmq")
RABBITMQ_USER = os.getenv("RABBITMQ_USER", "media")
RABBITMQ_PASSWORD = os.getenv("RABBITMQ_PASSWORD", "media_pass")
RABBITMQ_QUEUE = os.getenv("RABBITMQ_QUEUE", "media.jobs")


def process_message(body: bytes) -> None:
    payload = json.loads(body.decode("utf-8"))
    media_id = int(payload["media_id"])

    # Імітація обробки (resize/conversion)
    time.sleep(1)

    with psycopg2.connect(DATABASE_URL) as conn:
        with conn.cursor() as cur:
            cur.execute(
                "UPDATE media_files SET status = %s, processed_at = NOW() WHERE id = %s",
                ("processed", media_id),
            )
        conn.commit()


def main() -> None:
    credentials = pika.PlainCredentials(RABBITMQ_USER, RABBITMQ_PASSWORD)
    params = pika.ConnectionParameters(host=RABBITMQ_HOST, credentials=credentials)

    connection = pika.BlockingConnection(params)
    channel = connection.channel()
    channel.queue_declare(queue=RABBITMQ_QUEUE, durable=True)
    channel.basic_qos(prefetch_count=1)

    def callback(ch, method, properties, body):
        try:
            process_message(body)
            ch.basic_ack(delivery_tag=method.delivery_tag)
        except Exception as exc:  # pragma: no cover
            print(f"Worker error: {exc}")
            ch.basic_nack(delivery_tag=method.delivery_tag, requeue=True)

    channel.basic_consume(queue=RABBITMQ_QUEUE, on_message_callback=callback)
    print("Worker started. Waiting for messages...")
    channel.start_consuming()


if __name__ == "__main__":
    main()
