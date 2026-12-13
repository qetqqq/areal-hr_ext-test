from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.db import get_connection

router = APIRouter(prefix="/organizations", tags=["organizations"])


class OrganizationCreate(BaseModel):
    name: str
    comment: str | None = None


class OrganizationUpdate(BaseModel):
    name: str
    comment: str | None = None


@router.post("")
def create_organization(data: OrganizationCreate):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO organizations (name, comment)
                VALUES (%s, %s)
                RETURNING id, name, comment
                """,
                (data.name, data.comment),
            )
            created = cur.fetchone()
        conn.commit()
        return created
    finally:
        conn.close()


@router.get("")
def list_organizations():
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, name, comment
                FROM organizations
                ORDER BY id
                """
            )
            return cur.fetchall()
    finally:
        conn.close()


@router.get("/{org_id}")
def get_organization(org_id: int):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, name, comment
                FROM organizations
                WHERE id = %s
                """,
                (org_id,),
            )
            org = cur.fetchone()
        if not org:
            raise HTTPException(status_code=404, detail="Organization not found")
        return org
    finally:
        conn.close()


@router.put("/{org_id}")
def update_organization(org_id: int, data: OrganizationUpdate):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE organizations
                SET name = %s, comment = %s
                WHERE id = %s
                RETURNING id, name, comment
                """,
                (data.name, data.comment, org_id),
            )
            updated = cur.fetchone()
        if not updated:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Organization not found")
        conn.commit()
        return updated
    finally:
        conn.close()


@router.delete("/{org_id}")
def delete_organization(org_id: int):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                DELETE FROM organizations
                WHERE id = %s
                RETURNING id
                """,
                (org_id,),
            )
            deleted = cur.fetchone()
        if not deleted:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Organization not found")
        conn.commit()
        return {"deleted": True, "id": deleted["id"]}
    finally:
        conn.close()