from pydantic import BaseModel


class SuccessResponse(BaseModel):
    message: str = "Success"


class ErrorResponse(BaseModel):
    detail: str
