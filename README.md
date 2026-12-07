# DigitLab — Handwritten Digit Recognition

Draw a digit from **0 to 9** and let a PyTorch convolutional neural network predict it. DigitLab is a small web app with a browser drawing canvas and a FastAPI backend that runs inference locally.

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![PyTorch](https://img.shields.io/badge/Model-PyTorch-EE4C2C?logo=pytorch&logoColor=white)
![FastAPI](https://img.shields.io/badge/API-FastAPI-009688?logo=fastapi&logoColor=white)

## Interface

This is a new interface add by ihsan ullah

![alt text](image.png)

## Features

- Draw with a mouse, stylus, or touch screen; clear the canvas and try again.
- Predict one handwritten digit at a time and see the model's confidence.
- View class probabilities for all ten digits.
- Preprocess drawings into the 28 × 28 grayscale input expected by an MNIST classifier.
- Run the web app and model on your own machine.

## How it works

```mermaid
flowchart LR
    A[Draw on browser canvas] --> B[Send image to FastAPI]
    B --> C[Crop and resize to 28 × 28]
    C --> D[Normalize for MNIST]
    D --> E[PyTorch CNN]
    E --> F[Digit, confidence, probabilities]
    F --> A
```

The backend crops the non-black drawing, fits it inside a 20 × 20 area, centers it on a 28 × 28 black image, and applies MNIST normalization `(0.1307, 0.3081)`. The classifier returns softmax probabilities for classes 0–9.

## Tech stack

- **Backend:** Python, FastAPI, Uvicorn
- **Model:** PyTorch CNN, NumPy
- **Image processing:** Pillow
- **Frontend:** HTML, CSS, JavaScript Canvas

## Project structure

```text
.
├── app.py                 # FastAPI app, image preprocessing, prediction endpoint
├── model.py               # CNN architecture (must match the saved weights)
├── models/
│   └── mnist_cnn.pth      # Trained model weights
├── requirements.txt
└── static/
    ├── index.html
    ├── script.js
    └── style.css
```

## Run locally

Python 3.10 or newer is recommended. The supplied weights file at `models/mnist_cnn.pth` is needed to start the app; if you replace it, its architecture must match `CNNModel` in `model.py`.

### 1. Create and activate a virtual environment

**Windows (PowerShell):**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
python -m venv .venv
source .venv/bin/activate
```

### 2. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 3. Start the development server

```bash
uvicorn app:app --reload
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser, draw a digit, and select **Recognize digit**.

To use it from another device on the same Wi-Fi, run `uvicorn app:app --host 0.0.0.0 --port 8000` and open the computer's local IP address on that device. This development server is intended for a trusted local network.

## API

### `POST /predict`

Request JSON:

```json
{
  "image": "data:image/png;base64,..."
}
```

Successful responses include the predicted class, its confidence percentage, and ten class probabilities:

```json
{
  "prediction": 7,
  "confidence": 98.42,
  "probabilities": [0.01, 0.02, 0.03, 0.05, 0.1, 0.12, 0.2, 98.42, 0.8, 0.25]
}
```

An empty drawing returns HTTP `400` with the message `Draw a digit before predicting.`

## Model notes

`model.py` defines a two-convolution CNN with max pooling and fully connected layers. It expects a one-channel 28 × 28 image and outputs ten logits. The app loads `models/mnist_cnn.pth` at startup and uses CUDA when available, otherwise CPU. Keep the saved weights and model architecture in sync.

## Credits

**Salman**

- GitHub: [@itxsalmannkhann](https://github.com/itxsalmannkhann)
- LinkedIn: [Salman on LinkedIn](https://www.linkedin.com/in/itxsalmannkhann/)

