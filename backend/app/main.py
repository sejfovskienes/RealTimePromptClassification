from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.schemas.classify_prompt import UserPrompt
from app.services import onnx_service

app = FastAPI(title="PromptClassificationAPI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Welcom to PromptClassificationAPI!"}

@app.post("/classify")
def classify_prompt(req: UserPrompt):
    prompt = str(req.prompt)
    result = onnx_service.make_predictions(prompt)
    return {"result": result}