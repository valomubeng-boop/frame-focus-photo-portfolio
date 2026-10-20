"""Photo portfolio backend (FastAPI).

Run:
    cd backend
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000
"""
import json
import uuid
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

BASE = Path(__file__).parent
UPLOADS = BASE / "uploads"
DB = BASE / "photos.json"
UPLOADS.mkdir(exist_ok=True)

ALLOWED = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}
MAX_BYTES = 15 * 1024 * 1024

app = FastAPI(title="Enes Malik Arı Photo API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.mount("/uploads", StaticFiles(directory=UPLOADS), name="uploads")


def load() -> list[dict]:
    return json.loads(DB.read_text()) if DB.exists() else []


def save(items: list[dict]) -> None:
    DB.write_text(json.dumps(items, ensure_ascii=False, indent=2))


@app.get("/photos")
def list_photos():
    return load()


@app.post("/photos", status_code=201)
async def upload_photo(file: UploadFile = File(...), title: str = Form(""), category: str = Form("")):
    ext = ALLOWED.get(file.content_type or "")
    if not ext:
        raise HTTPException(400, "Only JPG, PNG or WEBP images are allowed")
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(400, "File too large (max 15MB)")
    pid = uuid.uuid4().hex
    (UPLOADS / f"{pid}{ext}").write_bytes(data)
    item = {"id": pid, "title": title or file.filename, "category": category, "url": f"/uploads/{pid}{ext}"}
    items = load()
    items.insert(0, item)
    save(items)
    return item


@app.delete("/photos/{pid}")
def delete_photo(pid: str):
    items = load()
    item = next((i for i in items if i["id"] == pid), None)
    if not item:
        raise HTTPException(404, "Not found")
    (BASE / item["url"].lstrip("/")).unlink(missing_ok=True)
    save([i for i in items if i["id"] != pid])
    return {"ok": True}
