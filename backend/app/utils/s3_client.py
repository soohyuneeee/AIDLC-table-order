import asyncio
import functools

import boto3

from app.config import settings


async def upload_file_to_s3(
    file_content: bytes, filename: str, content_type: str
) -> str:
    """Upload a file to S3 and return the public URL.

    Runs the synchronous boto3 call in a thread executor to avoid
    blocking the async event loop.
    """
    loop = asyncio.get_event_loop()
    url = await loop.run_in_executor(
        None,
        functools.partial(
            _upload_sync, file_content, filename, content_type
        ),
    )
    return url


def _upload_sync(file_content: bytes, filename: str, content_type: str) -> str:
    s3_client = boto3.client(
        "s3",
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=settings.S3_REGION,
    )
    s3_client.put_object(
        Bucket=settings.S3_BUCKET_NAME,
        Key=filename,
        Body=file_content,
        ContentType=content_type,
    )
    return (
        f"https://{settings.S3_BUCKET_NAME}.s3.{settings.S3_REGION}"
        f".amazonaws.com/{filename}"
    )
