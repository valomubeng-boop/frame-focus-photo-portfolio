# Photo backend (Python / FastAPI)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

- `GET /photos` – list photos
- `POST /photos` – multipart upload (`file`, `title`, `category`)
- `DELETE /photos/{id}` – remove a photo

Frontend reads the API address from `VITE_API_URL` (default `http://localhost:8000`).
