from fastapi import FastAPI
from app.db import get_connection
from app.routers import organizations

app = FastAPI(title="hr_ext API")
app.include_router(organizations.router)


@app.get("/health")
def health_check():
    conn = get_connection()
    conn.close()
    return {"status": "ok", "db": "connected"}
