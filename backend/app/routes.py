from collections import Counter
from fastapi import APIRouter, HTTPException, Header, status
from pydantic import BaseModel, Field
from typing import Literal, Optional
from app.supabase_client import supabase

router = APIRouter(prefix="/api", tags=["CampusConnect API"])

# Default test student ID from seeded data (Student 1)
DEFAULT_TEST_STUDENT_ID = "22222222-2222-2222-2222-222222222222"
DEFAULT_ORGANIZER_ID = "11111111-1111-1111-1111-111111111111"


# ============================================================
# Request / Response Schemas
# ============================================================
class RegistrationRequest(BaseModel):
    event_id: str


class EventCreateRequest(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    capacity: int = Field(gt=0, le=5000)
    status: Literal["open", "closed"] = "open"


class EventStatusUpdate(BaseModel):
    status: Literal["open", "closed"]


# ============================================================
# FR-02: Browse Events
# GET /api/events
# ============================================================
@router.get("/events", summary="Browse all campus events")
def list_events(search: Optional[str] = None):
    query = supabase.table("events").select("id, title, capacity, status, organizer_id")
    if search:
        query = query.ilike("title", f"%{search}%")

    events_res = query.execute()
    events = events_res.data or []

    regs_res = supabase.table("registrations").select("event_id").execute()
    counts = Counter(row["event_id"] for row in (regs_res.data or []))

    return [
        {
            **ev,
            "booked_seats": counts.get(ev["id"], 0),
            "seats_left": max(0, ev["capacity"] - counts.get(ev["id"], 0)),
        }
        for ev in events
    ]


# ============================================================
# Organizer: Create Event
# POST /api/events
# ============================================================
@router.post("/events", status_code=status.HTTP_201_CREATED, summary="Create a new campus event (Organizer only)")
def create_event(
    payload: EventCreateRequest,
    x_user_id: Optional[str] = Header(default=DEFAULT_ORGANIZER_ID, description="Authenticated Organizer ID"),
):
    if not x_user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")

    user_res = supabase.table("users").select("id, role").eq("id", x_user_id).execute()
    if not user_res.data or user_res.data[0]["role"] not in ("organizer", "admin"):
        raise HTTPException(status_code=403, detail="Forbidden: Only organizers can create events")

    clean_title = payload.title.strip()
    if len(clean_title) < 2:
        raise HTTPException(status_code=400, detail="Event title must be at least 2 characters")

    insert_res = supabase.table("events").insert({
        "organizer_id": x_user_id,
        "title": clean_title,
        "capacity": payload.capacity,
        "status": payload.status,
    }).execute()

    if not insert_res.data:
        raise HTTPException(status_code=500, detail="Failed to create event")

    new_event = insert_res.data[0]
    return {
        **new_event,
        "booked_seats": 0,
        "seats_left": new_event["capacity"],
    }


# ============================================================
# Organizer: Toggle Event Status (open / closed)
# PATCH /api/events/{event_id}/status
# ============================================================
@router.patch("/events/{event_id}/status", summary="Update event registration status (Organizer only)")
def update_event_status(
    event_id: str,
    payload: EventStatusUpdate,
    x_user_id: Optional[str] = Header(default=DEFAULT_ORGANIZER_ID),
):
    event_res = supabase.table("events").select("*").eq("id", event_id).execute()
    if not event_res.data:
        raise HTTPException(status_code=404, detail="Event not found")

    if event_res.data[0]["organizer_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="Forbidden: You can only update events you own")

    update_res = (
        supabase.table("events")
        .update({"status": payload.status})
        .eq("id", event_id)
        .execute()
    )
    updated = (update_res.data or [event_res.data[0]])[0]

    reg_count_res = supabase.table("registrations").select("id", count="exact").eq("event_id", event_id).execute()
    booked_count = reg_count_res.count or 0
    return {
        **updated,
        "booked_seats": booked_count,
        "seats_left": max(0, updated["capacity"] - booked_count),
    }


# ============================================================
# FR-03: View Event Details
# GET /api/events/{event_id}
# ============================================================
@router.get("/events/{event_id}", summary="Get single event details")
def get_event_details(event_id: str):
    event_res = supabase.table("events").select("*").eq("id", event_id).execute()
    if not event_res.data:
        raise HTTPException(status_code=404, detail="Event not found")

    event = event_res.data[0]

    reg_count_res = supabase.table("registrations").select("id", count="exact").eq("event_id", event_id).execute()
    booked_count = reg_count_res.count or 0
    seats_left = max(0, event["capacity"] - booked_count)

    return {
        **event,
        "booked_seats": booked_count,
        "seats_left": seats_left,
    }


# ============================================================
# FR-04: Register for an Event (HERO FEATURE - Slides 47, 55, 57)
# POST /api/registrations
# ============================================================
@router.post("/registrations", status_code=status.HTTP_201_CREATED, summary="Register student for an event")
def register_for_event(
    payload: RegistrationRequest,
    x_user_id: Optional[str] = Header(default=DEFAULT_TEST_STUDENT_ID, description="Authenticated User ID"),
):
    """
    Core Registration Logic with 5 Production Guards:
    1. Authenticate user context (User identity from header, not body!)
    2. Check Event exists and is 'open'
    3. Check Duplicate Registration
    4. Check Seat Capacity
    5. Save Registration Record
    """
    user_id = x_user_id
    event_id = payload.event_id

    if not user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")

    event_res = supabase.table("events").select("*").eq("id", event_id).execute()
    if not event_res.data:
        raise HTTPException(status_code=404, detail="Event not found")

    event = event_res.data[0]
    if event["status"] != "open":
        raise HTTPException(status_code=400, detail="Event is closed for registration")

    existing_reg = (
        supabase.table("registrations")
        .select("id")
        .eq("user_id", user_id)
        .eq("event_id", event_id)
        .execute()
    )

    if existing_reg.data:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="DUPLICATE_REGISTRATION",
        )

    count_res = (
        supabase.table("registrations")
        .select("id", count="exact")
        .eq("event_id", event_id)
        .execute()
    )

    current_count = count_res.count or 0
    if current_count >= event["capacity"]:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="EVENT_FULL",
        )

    insert_res = supabase.table("registrations").insert({
        "user_id": user_id,
        "event_id": event_id,
    }).execute()

    if not insert_res.data:
        raise HTTPException(status_code=500, detail="Failed to create registration")

    new_reg = insert_res.data[0]
    return {
        "id": new_reg["id"],
        "event_id": event_id,
        "status": "REGISTERED",
    }


# ============================================================
# Cancel Registration
# DELETE /api/registrations/{event_id}
# ============================================================
@router.delete("/registrations/{event_id}", summary="Cancel student's registration for an event")
def cancel_registration(
    event_id: str,
    x_user_id: Optional[str] = Header(default=DEFAULT_TEST_STUDENT_ID),
):
    if not x_user_id:
        raise HTTPException(status_code=401, detail="Not authenticated")

    existing = (
        supabase.table("registrations")
        .select("id")
        .eq("user_id", x_user_id)
        .eq("event_id", event_id)
        .execute()
    )
    if not existing.data:
        raise HTTPException(status_code=404, detail="Registration not found")

    supabase.table("registrations").delete().eq("user_id", x_user_id).eq("event_id", event_id).execute()
    return {"status": "CANCELLED", "event_id": event_id}


# ============================================================
# FR-06: View My Registrations (Slide 46)
# GET /api/me/registrations
# ============================================================
@router.get("/me/registrations", summary="Get registered events for current student")
def get_my_registrations(
    x_user_id: Optional[str] = Header(default=DEFAULT_TEST_STUDENT_ID),
):
    response = (
        supabase.table("registrations")
        .select("id, created_at, events(id, title, capacity, status)")
        .eq("user_id", x_user_id)
        .execute()
    )

    return response.data


# ============================================================
# FR-07: Organizer Attendee View (Slide 22 & 46)
# GET /api/events/{event_id}/registrations
# ============================================================
@router.get("/events/{event_id}/registrations", summary="View attendees for owned event")
def get_event_attendees(
    event_id: str,
    x_user_id: Optional[str] = Header(default=DEFAULT_ORGANIZER_ID),
):
    event_res = supabase.table("events").select("organizer_id").eq("id", event_id).execute()
    if not event_res.data:
        raise HTTPException(status_code=404, detail="Event not found")

    if event_res.data[0]["organizer_id"] != x_user_id:
        raise HTTPException(status_code=403, detail="Forbidden: You can only view attendees for events you own")

    attendees_res = (
        supabase.table("registrations")
        .select("id, created_at, users(id, email, role)")
        .eq("event_id", event_id)
        .execute()
    )

    return attendees_res.data
