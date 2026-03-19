from fastapi import APIRouter, Depends, UploadFile, File
from app.utils.auth_deps import require_admin
from app.services.upload_service import UploadService

router = APIRouter()

@router.post("/image")
async def upload_image(
    file: UploadFile = File(...),
    current_user: dict = Depends(require_admin)
):
    url = await UploadService.upload_image(file)
    return {"image_url": url}
