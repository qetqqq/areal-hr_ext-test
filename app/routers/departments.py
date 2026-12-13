from fastapi import APIRouter, HTTPException
from psycopg2 import errors
from pydantic import BaseModel
from app.db import get_connection

router = APIRouter(prefix="/departments", tags=["departments"])


class DepartmentCreate(BaseModel):
    organization_id: int
    parent_id: int | None = None
    name: str
    comment: str | None = None


class DepartmentUpdate(BaseModel):
    organization_id: int
    parent_id: int | None = None
    name: str
    comment: str | None = None


@router.post("")
def create_department(data: DepartmentCreate):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO departments (organization_id, parent_id, name, comment)
                VALUES (%s, %s, %s, %s)
                RETURNING id, organization_id, parent_id, name, comment
                """,
                (data.organization_id, data.parent_id, data.name, data.comment),
            )
            created = cur.fetchone()
        conn.commit()
        return created
    except errors.ForeignKeyViolation:
        conn.rollback()
        raise HTTPException(
            status_code=400,
            detail="Invalid organization_id or parent_id",
        )
    finally:
        conn.close()


@router.get("")
def list_departments(organization_id: int | None = None):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            if organization_id is not None:
                cur.execute(
                    """
                    SELECT id, organization_id, parent_id, name, comment
                    FROM departments
                    WHERE organization_id = %s
                    ORDER BY id
                    """,
                    (organization_id,),
                )
            else:
                cur.execute(
                    """
                    SELECT id, organization_id, parent_id, name, comment
                    FROM departments
                    ORDER BY id
                    """
                )
            return cur.fetchall()
    finally:
        conn.close()


@router.get("/{dept_id}")
def get_department(dept_id: int):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, organization_id, parent_id, name, comment
                FROM departments
                WHERE id = %s
                """,
                (dept_id,),
            )
            dept = cur.fetchone()
        if not dept:
            raise HTTPException(status_code=404, detail="Department not found")
        return dept
    finally:
        conn.close()


@router.put("/{dept_id}")
def update_department(dept_id: int, data: DepartmentUpdate):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE departments
                SET organization_id = %s, parent_id = %s, name = %s, comment = %s
                WHERE id = %s
                RETURNING id, organization_id, parent_id, name, comment
                """,
                (data.organization_id, data.parent_id, data.name, data.comment, dept_id),
            )
            updated = cur.fetchone()
        if not updated:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Department not found")
        conn.commit()
        return updated
    except errors.ForeignKeyViolation:
        conn.rollback()
        raise HTTPException(
            status_code=400,
            detail="Invalid organization_id or parent_id",
        )
    finally:
        conn.close()


@router.delete("/{dept_id}")
def delete_department(dept_id: int):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                DELETE FROM departments
                WHERE id = %s
                RETURNING id
                """,
                (dept_id,),
            )
            deleted = cur.fetchone()
        if not deleted:
            conn.rollback()
            raise HTTPException(status_code=404, detail="Department not found")
        conn.commit()
        return {"deleted": True, "id": deleted["id"]}
    finally:
        conn.close()