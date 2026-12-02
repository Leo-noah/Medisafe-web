"""Google-account medicine storage in the reminder SQLite database."""

import hashlib
import json
import os
import threading
import time

from fastapi import Header, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field


PROJECT_ID = os.getenv(
    "FIREBASE_PROJECT_ID",
    "medisafe-58366",
)

_verified = {}
_verification_lock = threading.Lock()
_google_request = None


def google_uid(authorization):
    global _google_request

    if not authorization.startswith("Bearer "):
        raise HTTPException(
            401,
            "Google sign-in required",
        )

    token = authorization[7:]

    if not 100 <= len(token) <= 10000:
        raise HTTPException(
            401,
            "Invalid Firebase ID token",
        )

    key = hashlib.sha256(
        token.encode()
    ).hexdigest()

    now = time.time()

    with _verification_lock:
        cached = _verified.get(key)

        if cached and cached[1] > now:
            return cached[0]

        from google.oauth2 import id_token
        from google.auth.transport.requests import Request
        from google.auth.exceptions import TransportError

        import requests
        import cachecontrol

        if _google_request is None:
            session = cachecontrol.CacheControl(
                requests.Session()
            )

            _google_request = Request(
                session=session
            )

        def request(*args, **kwargs):
            kwargs["timeout"] = 10

            return _google_request(
                *args,
                **kwargs,
            )

        try:
            claims = id_token.verify_firebase_token(
                token,
                request,
                audience=PROJECT_ID,
            )

        except TransportError:
            raise HTTPException(
                503,
                "Google token verification temporarily unavailable",
            )

        except (ValueError, KeyError):
            raise HTTPException(
                401,
                "Invalid or expired Firebase ID token",
            )

        uid = claims.get("sub")

        if (
            claims.get("iss")
            != f"https://securetoken.google.com/{PROJECT_ID}"
            or not isinstance(uid, str)
            or not 1 <= len(uid) <= 128
            or claims.get("auth_time", now + 1) > now
        ):
            raise HTTPException(
                401,
                "Invalid Firebase identity",
            )

        if len(_verified) >= 256:
            _verified.clear()

        _verified[key] = (
            uid,
            min(now + 60, claims["exp"]),
        )

        return uid


def register(
    app,
    database,
    device_hash,
    reminder_lock,
    reminder_model,
    verify_uid=None,
):
    verify = verify_uid or google_uid

    with database() as connection:
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS account_states (
                uid TEXT PRIMARY KEY,
                revision INTEGER NOT NULL,
                data TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS device_accounts (
                token_hash TEXT PRIMARY KEY,
                uid TEXT NOT NULL,

                FOREIGN KEY(token_hash)
                    REFERENCES devices(token_hash)
                    ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS account_devices_uid
                ON device_accounts(uid);
        """)

    def account(connection, uid):
        row = connection.execute(
            """
            SELECT revision, data
            FROM account_states
            WHERE uid = ?
            """,
            (uid,),
        ).fetchone()

        if row:
            return {
                "revision": row["revision"],
                "data": json.loads(row["data"]),
            }

        return {
            "revision": 0,
            "data": {
                "medicines": [],
                "logs": [],
            },
        }

    def validate(data):
        if (
            not isinstance(data, dict)
            or set(data) != {"medicines", "logs"}
        ):
            raise HTTPException(
                422,
                "Invalid medicine record format",
            )

        medicines = data["medicines"]
        logs = data["logs"]

        if (
            not isinstance(medicines, list)
            or not isinstance(logs, list)
        ):
            raise HTTPException(
                422,
                "Invalid medicine lists",
            )

        if (
            len(medicines) > 200
            or len(logs) > 4000
        ):
            raise HTTPException(
                422,
                "Account limit: 200 medicines and 4000 taken records",
            )

        required_fields = {
            "id",
            "name",
            "dose",
            "notes",
            "startDate",
            "endDate",
            "times",
        }

        for medicine in medicines:
            if (
                not isinstance(medicine, dict)
                or set(medicine) != required_fields
            ):
                raise HTTPException(
                    422,
                    "Invalid medicine fields",
                )

            if (
                not isinstance(medicine["notes"], str)
                or len(medicine["notes"]) > 4000
            ):
                raise HTTPException(
                    422,
                    "A note may contain at most 4000 characters",
                )

            if any(
                not isinstance(medicine[key], str)
                or not medicine[key].strip()
                for key in ("name", "dose")
            ):
                raise HTTPException(
                    422,
                    "Medicine name and amount are required",
                )

        medicine_ids = {
            medicine["id"]
            for medicine in medicines
            if isinstance(medicine.get("id"), str)
        }

        seen_logs = set()

        allowed_log_fields = {
            "medicineId",
            "date",
            "time",
            "takenAt",
            "medicineName",
            "dose",
        }

        required_log_fields = {
            "medicineId",
            "date",
            "time",
            "takenAt",
        }

        for log in logs:
            if (
                not isinstance(log, dict)
                or not required_log_fields <= set(log)
                or set(log) - allowed_log_fields
            ):
                raise HTTPException(
                    422,
                    "Invalid taken record",
                )

            if any(
                not isinstance(value, str)
                or len(value) > 300
                for value in log.values()
            ):
                raise HTTPException(
                    422,
                    "Invalid taken record values",
                )

            key = (
                log["medicineId"],
                log["date"],
                log["time"],
            )

            if (
                log["medicineId"] not in medicine_ids
                or key in seen_logs
            ):
                raise HTTPException(
                    422,
                    "Duplicate or orphan taken record",
                )

            seen_logs.add(key)

        try:
            reminder_model.model_validate({
                "language": "en",
                "timezone": "UTC",

                "medicines": [
                    {
                        **{
                            key: value
                            for key, value in medicine.items()
                            if key != "notes"
                        },
                        "endDate": medicine["endDate"] or None,
                    }
                    for medicine in medicines
                ],

                "logs": [
                    {
                        key: log[key]
                        for key in (
                            "medicineId",
                            "date",
                            "time",
                        )
                    }
                    for log in logs
                ],
            })

        except Exception:
            raise HTTPException(
                422,
                "Invalid medicine dates, names, doses or times",
            )

        encoded = json.dumps(
            data,
            ensure_ascii=False,
        )

        if len(encoded.encode("utf-8")) > 750000:
            raise HTTPException(
                413,
                "The account record is too large",
            )

        return encoded

    def settings_for(data, old):
        previous = {
            medicine["id"]: medicine
            for medicine in old.get("medicines", [])
        }

        medicines = []

        for medicine in data["medicines"]:
            before = previous.get(
                medicine["id"],
                {},
            )

            same_name = (
                before.get("name")
                == medicine["name"]
            )

            medicines.append({
                "id": medicine["id"],
                "name": medicine["name"],
                "dose": medicine["dose"],

                "nameEn": (
                    before.get(
                        "nameEn",
                        medicine["name"],
                    )
                    if same_name
                    else medicine["name"]
                ),

                "nameMy": (
                    before.get(
                        "nameMy",
                        medicine["name"],
                    )
                    if same_name
                    else medicine["name"]
                ),

                "startDate": medicine["startDate"],
                "endDate": medicine["endDate"] or None,
                "times": medicine["times"],
            })

        try:
            return reminder_model.model_validate({
                "language": old.get(
                    "language",
                    "my",
                ),

                "timezone": old.get(
                    "timezone",
                    "Asia/Rangoon",
                ),

                "medicines": medicines,

                "logs": [
                    {
                        key: log[key]
                        for key in (
                            "medicineId",
                            "date",
                            "time",
                        )
                    }
                    for log in data["logs"]
                ],
            }).model_dump_json()

        except Exception:
            raise HTTPException(
                422,
                "Invalid reminder language or time zone",
            )

    def linked_uid(connection, owner):
        row = connection.execute(
            """
            SELECT uid
            FROM device_accounts
            WHERE token_hash = ?
            """,
            (owner,),
        ).fetchone()

        return row["uid"] if row else None

    def save_preferences(owner, settings):
        with reminder_lock, database() as connection:
            uid = linked_uid(
                connection,
                owner,
            )

            if uid is None:
                return None

            payload = settings_for(
                account(connection, uid)["data"],
                settings.model_dump(mode="json"),
            )

            connection.execute(
                """
                INSERT INTO schedules(token_hash, payload)
                VALUES(?, ?)

                ON CONFLICT(token_hash)
                DO UPDATE SET payload = excluded.payload
                """,
                (owner, payload),
            )

        return {"ok": True}

    class Update(BaseModel):
        revision: int = Field(ge=0)
        data: dict

    class Preferences(BaseModel):
        language: str = "my"
        timezone: str = "Asia/Rangoon"

    @app.get("/account/state")
    def read_state(
        authorization: str = Header(default=""),
    ):
        uid = verify(authorization)

        with database() as connection:
            return account(connection, uid)

    @app.put("/account/state")
    def update_state(
        update: Update,
        authorization: str = Header(default=""),
    ):
        uid = verify(authorization)

        encoded = validate(update.data)

        with reminder_lock, database() as connection:
            current = account(
                connection,
                uid,
            )

            if update.revision != current["revision"]:
                return JSONResponse(
                    status_code=409,
                    content={
                        "current": current,
                    },
                )

            revision = current["revision"] + 1

            connection.execute(
                """
                INSERT INTO account_states(
                    uid,
                    revision,
                    data
                )
                VALUES(?, ?, ?)

                ON CONFLICT(uid)
                DO UPDATE SET
                    revision = excluded.revision,
                    data = excluded.data
                """,
                (
                    uid,
                    revision,
                    encoded,
                ),
            )

            rows = connection.execute(
                """
                SELECT d.token_hash, s.payload

                FROM device_accounts d

                LEFT JOIN schedules s
                    ON s.token_hash = d.token_hash

                WHERE d.uid = ?
                """,
                (uid,),
            ).fetchall()

            # Update every registered device for this account.
            for row in rows:
                old = (
                    json.loads(row["payload"])
                    if row["payload"]
                    else {}
                )

                payload = settings_for(
                    update.data,
                    old,
                )

                connection.execute(
                    """
                    INSERT INTO schedules(token_hash, payload)
                    VALUES(?, ?)

                    ON CONFLICT(token_hash)
                    DO UPDATE SET payload = excluded.payload
                    """,
                    (
                        row["token_hash"],
                        payload,
                    ),
                )

        return {
            "revision": revision,
            "data": update.data,
        }

    @app.post("/account/device")
    def bind_device(
        preferences: Preferences,
        authorization: str = Header(default=""),
        x_device_token: str = Header(default=""),
    ):
        uid = verify(authorization)

        owner = device_hash(
            "Bearer " + x_device_token
        )

        with reminder_lock, database() as connection:
            existing = connection.execute(
                """
                SELECT 1
                FROM devices
                WHERE token_hash = ?
                """,
                (owner,),
            ).fetchone()

            if not existing:
                raise HTTPException(
                    404,
                    "Register this browser subscription first",
                )

            previous_uid = linked_uid(
                connection,
                owner,
            )

            if previous_uid and previous_uid != uid:
                connection.execute(
                    """
                    DELETE FROM push_jobs
                    WHERE token_hash = ?
                    """,
                    (owner,),
                )

                connection.execute(
                    """
                    DELETE FROM schedules
                    WHERE token_hash = ?
                    """,
                    (owner,),
                )

            payload = settings_for(
                account(connection, uid)["data"],
                preferences.model_dump(),
            )

            connection.execute(
                """
                INSERT OR REPLACE INTO device_accounts(
                    token_hash,
                    uid
                )
                VALUES(?, ?)
                """,
                (owner, uid),
            )

            connection.execute(
                """
                INSERT INTO schedules(token_hash, payload)
                VALUES(?, ?)

                ON CONFLICT(token_hash)
                DO UPDATE SET payload = excluded.payload
                """,
                (owner, payload),
            )

        return {"ok": True}

    @app.post("/account/device/guest")
    def guest_device(
        authorization: str = Header(default=""),
    ):
        owner = device_hash(authorization)

        with reminder_lock, database() as connection:
            if linked_uid(connection, owner) is not None:
                connection.execute(
                    """
                    DELETE FROM device_accounts
                    WHERE token_hash = ?
                    """,
                    (owner,),
                )

                connection.execute(
                    """
                    DELETE FROM push_jobs
                    WHERE token_hash = ?
                    """,
                    (owner,),
                )

                connection.execute(
                    """
                    DELETE FROM schedules
                    WHERE token_hash = ?
                    """,
                    (owner,),
                )

        return {"ok": True}

    return save_preferences