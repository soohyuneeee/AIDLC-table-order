import os
import uuid
from fastapi import HTTPException, UploadFile

ALLOWED_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"}
MAX_SIZE = 5 * 1024 * 1024  # 5MB
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), '..', '..', 'uploads')


class UploadService:
    @staticmethod
    async def upload_image(file: UploadFile) -> str:
        if file.content_type not in ALLOWED_TYPES:
            raise HTTPException(status_code=400, detail="File type not allowed. Allowed: jpg, jpeg, png, gif, webp")

        content = await file.read()
        if len(content) > MAX_SIZE:
            raise HTTPException(status_code=400, detail="File size exceeds 5MB limit")

        ext = file.filename.rsplit(".", 1)[-1] if file.filename and "." in file.filename else "jpg"
        filename = f"{uuid.uuid4()}.{ext}"

        os.makedirs(UPLOAD_DIR, exist_ok=True)
        filepath = os.path.join(UPLOAD_DIR, filename)
        with open(filepath, "wb") as f:
            f.write(content)

        return f"/uploads/{filename}"
