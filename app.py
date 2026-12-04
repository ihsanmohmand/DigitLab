from pathlib import Path
import base64, io
import numpy as np
import torch
from PIL import Image
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from model import CNNModel

BASE = Path(__file__).resolve().parent
MODEL_PATH = BASE / "models" / "mnist_cnn.pth"
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = CNNModel().to(device)
if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Copy mnist_cnn.pth into {MODEL_PATH.parent}")
model.load_state_dict(torch.load(MODEL_PATH, map_location=device, weights_only=True))
model.eval()

app = FastAPI(title="DigitLab")
app.mount("/static", StaticFiles(directory=BASE / "static"), name="static")

class Drawing(BaseModel):
    image: str

def preprocess(data_url):
    encoded = data_url.split(",", 1)[1] if "," in data_url else data_url
    image = Image.open(io.BytesIO(base64.b64decode(encoded))).convert("L")
    arr = np.asarray(image)
    mask = arr > 40
    if not mask.any():
        raise ValueError("Draw a digit before predicting.")
    rows, cols = np.where(mask)
    digit = image.crop((int(cols.min()), int(rows.min()), int(cols.max())+1, int(rows.max())+1))
    digit.thumbnail((20, 20), Image.Resampling.LANCZOS)
    canvas = Image.new("L", (28, 28), 0)
    canvas.paste(digit, ((28-digit.width)//2, (28-digit.height)//2))
    pixels = np.asarray(canvas, dtype=np.float32) / 255.0
    pixels = (pixels - 0.1307) / 0.3081
    return torch.from_numpy(pixels).unsqueeze(0).unsqueeze(0).to(device)

@app.get("/")
def home():
    return FileResponse(BASE / "static" / "index.html")

@app.post("/predict")
def predict(drawing: Drawing):
    try:
        x = preprocess(drawing.image)
        with torch.no_grad():
            probs = torch.softmax(model(x), dim=1)[0]
            pred = int(probs.argmax().item())
        return {"prediction": pred, "confidence": round(float(probs[pred])*100, 2),
                "probabilities": [round(float(p)*100, 2) for p in probs]}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        raise HTTPException(status_code=400, detail="Could not process this drawing.")
