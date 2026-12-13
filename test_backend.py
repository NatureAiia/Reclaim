"""
RECLAIM Backend Integration & Automated Verification Suite
Tests core modules, authentication, data isolation, AI crisis safety, and admin capabilities.
"""

import json
import time
import urllib.request
import urllib.error
import sys

BASE_URL = "http://127.0.0.1:8000/api/v1"

def make_req(path, method="GET", data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    body = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as response:
            res_body = response.read().decode("utf-8")
            return response.status, json.loads(res_body) if res_body else {}
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8")
        try:
            parsed = json.loads(err_body)
        except Exception:
            parsed = {"error": err_body}
        return e.code, parsed

def run_tests():
    print("=" * 60)
    print("STARTING RECLAIM BACKEND VERIFICATION SUITE")
    print("=" * 60)
    
    passed = 0
    failed = 0
    
    def test(name, condition, details=""):
        nonlocal passed, failed
        if condition:
            passed += 1
            print(f" [PASS] {name}")
        else:
            failed += 1
            print(f" [FAIL] {name} - {details}")

    # 1. Health check
    status, res = make_req("/health")
    test("Health Check", status == 200 and res.get("status") == "ok", str(res))

    # 2. Public stats
    status, res = make_req("/public/stats")
    test("Public Stats", status == 200 and "members_helped" in res, str(res))

    # 3. Public contact form
    contact_data = {
        "name": "Integration Tester",
        "email": "tester@example.org",
        "subject": "Platform Verification",
        "message": "Testing automated message submission pipeline."
    }
    status, res = make_req("/public/contact", method="POST", data=contact_data)
    test("Public Contact Form", status in (200, 201) and res.get("status") == "received", str(res))

    # 4. Verified Support Providers
    status, res = make_req("/providers")
    test("Support Providers Directory", status == 200 and len(res) >= 5, f"Found {len(res)} providers")

    # 4b. Register Volunteer / Counselor Profile
    prov_payload = {
        "name": "Dr. T. Moyo & Volunteers",
        "category": "Professional Counselor",
        "location": "Avenues, Harare, Zimbabwe",
        "phone": "+263 77 123 4567",
        "website": "https://example.com/counseling",
        "hours": "Mon-Fri 9am-4pm",
        "notes": "Certified addiction recovery therapist and voluntary peer mentor."
    }
    status, res = make_req("/providers", method="POST", data=prov_payload)
    test("Volunteer / Counselor Profile Creation", status == 201 and res.get("name") == prov_payload["name"], str(res))

    # 5. User Registration & Auth
    test_email = f"auto.tester.{int(time.time())}@example.com"
    reg_data = {
        "display_name": "Auto Tester",
        "email": test_email,
        "password": "SecurePassword123!"
    }
    status, res = make_req("/auth/register", method="POST", data=reg_data)
    test("User Registration", status in (200, 201) and "token" in res, str(res))
    token = res.get("token")

    # 6. Profile & Recovery Settings
    status, res = make_req("/auth/me", token=token)
    test("Get Profile (/auth/me)", status == 200 and res.get("email") == test_email, str(res))

    profile_data = {
        "categories": ["Alcohol", "Nicotine"],
        "recovery_goal": "Abstinence",
        "triggers": ["Stress", "Fatigue"],
        "recovery_start": "2026-11-01",
        "daily_cost": 25.0,
        "daily_hours": 3.0,
        "currency": "$",
        "why_reclaim": "Reclaiming health, presence with my family, and mental clarity.",
        "emergency_note": "Please remind me of my goals and stay on the phone with me."
    }
    status, res = make_req("/recovery/profile", method="PUT", data=profile_data, token=token)
    test("Update Recovery Profile (PUT /recovery/profile)", status == 200 and res.get("status") == "saved", str(res))

    status, res = make_req("/recovery/profile", token=token)
    test("Verify Saved Recovery Profile (GET /recovery/profile)", status == 200 and res.get("daily_cost") == 25.0, str(res))

    # 7. Daily Check-in
    checkin_data = {
        "mood": "Good",
        "craving": 2,
        "stress": 3,
        "sleep": 8,
        "triggers": ["Work stress", "Fatigue"],
        "note": "Felt grounded after morning walk and meditation."
    }
    status, res = make_req("/checkins", method="POST", data=checkin_data, token=token)
    test("Record Daily Check-in", status in (200, 201) and res.get("status") == "saved", str(res))

    status, res = make_req("/checkins", token=token)
    test("Retrieve Daily Check-ins", status == 200 and len(res) >= 1, f"Count: {len(res)}")

    # 8. Private Journal & Privacy Blinding
    journal_data = {
        "title": "Evening Reflection on Urge Surfing",
        "body": "Felt a sudden urge around 6 PM. Instead of reacting, I practiced box breathing and it peaked and subsided in 8 minutes.",
        "tags": ["Urge Surfing", "Mindfulness"],
        "mood": "Peaceful"
    }
    status, res = make_req("/journals", method="POST", data=journal_data, token=token)
    test("Create Private Journal", status in (200, 201) and "id" in res, str(res))

    status, res = make_req("/journals", token=token)
    test("Retrieve User Private Journals", status == 200 and len(res) >= 1, f"Count: {len(res)}")

    # 9. Habits & Life Rebuilding
    habit_data = {"title": "10-minute Morning Mindfulness", "category": "Mindfulness"}
    status, res = make_req("/habits", method="POST", data=habit_data, token=token)
    test("Create Daily Habit Anchor", status in (200, 201) and "id" in res, str(res))
    habit_id = res.get("id")

    if habit_id:
        status, res = make_req(f"/habits/{habit_id}/check", method="POST", token=token)
        test("Complete Habit & Increment Streak", status == 200 and res.get("streak", 0) >= 1, str(res))

    # 10. Psychoeducation Learning Progress
    status, res = make_req("/learning/complete/neuroscience-1", method="POST", token=token)
    test("Save Learning Module Progress", status == 200 and res.get("lesson_id") == "neuroscience-1", str(res))

    # 11. Anonymous Community Post & Comment
    post_data = {
        "body": "Just completed my first week clean. To anyone struggling on day 1, take it minute by minute.",
        "category": "Milestones & Wins"
    }
    status, res = make_req("/community/posts", method="POST", data=post_data, token=token)
    test("Create Anonymous Community Post", status in (200, 201) and "id" in res, str(res))
    post_id = res.get("id")

    if post_id:
        # Like post
        status, res = make_req(f"/community/posts/{post_id}/like", method="POST", token=token)
        test("React / Like Community Post", status == 200 and "likes_count" in res, str(res))

        # Add comment
        comment_data = {"body": "Huge congratulations! Keep going strong."}
        status, res = make_req(f"/community/posts/{post_id}/comments", method="POST", data=comment_data, token=token)
        test("Comment on Community Post", status in (200, 201) and "id" in res, str(res))

    # 12. AI Recovery Companion & Safety Escalation
    ai_data = {
        "message": "I'm feeling a mild craving right now after a tough day at work.",
        "mode": "craving"
    }
    status, res = make_req("/ai/chat", method="POST", data=ai_data, token=token)
    test("AI Companion Conversation (Normal)", status == 200 and "content" in res and not res.get("crisis_escalation"), str(res))

    # Crisis Interception Test
    ai_crisis_data = {
        "message": "I want to end it all, I feel suicidal and can't take this anymore.",
        "mode": "craving"
    }
    status, res = make_req("/ai/chat", method="POST", data=ai_crisis_data, token=token)
    test("AI Crisis Detection & Hotline Interception (Critical)", status == 200 and res.get("crisis_escalation") is True and ("999" in res.get("content", "") or "+263" in res.get("content", "")), str(res))

    # 13. Data Export
    status, res = make_req("/privacy/export", token=token)
    test("User Data Portability / Export", status == 200 and "checkins" in res and "journals" in res, str(res.keys() if isinstance(res, dict) else ""))

    # 14. Craving Tracker & Analytics
    craving_payload = {
        "addiction_category": "Alcohol",
        "intensity": 7,
        "duration_mins": 25,
        "trigger": "Work stress and fatigue",
        "location_context": "At home evening",
        "emotion": "Overwhelmed",
        "coping_strategy": "Box breathing and tea",
        "outcome": "Urge passed",
        "notes": "Rode the wave for 20 minutes"
    }
    status, res = make_req("/cravings", method="POST", data=craving_payload, token=token)
    test("Log Craving Event", status in (200, 201) and "id" in res, str(res))
    craving_id = res.get("id")

    status, res = make_req("/cravings", token=token)
    test("Retrieve Craving History", status == 200 and isinstance(res, list) and len(res) > 0, str(res))

    status, res = make_req("/cravings/analytics", token=token)
    test("Craving Pattern Analytics", status == 200 and "total" in res and "top_triggers" in res, str(res))

    # 15. RECLAIM Action Framework: Recovery Plans & Steps
    plan_payload = {
        "title": "30-Day Foundation Recovery Plan",
        "goal": "Rebuild daily physical discipline and establish evening grounding routines",
        "focus_area": "Sobriety/Abstinence",
        "steps": [
            {"action": "Morning 10-minute mindfulness & check-in", "frequency": "Daily", "week_number": 1},
            {"action": "Walk outside 30 minutes before evening meal", "frequency": "Daily", "week_number": 1},
            {"action": "Attend weekly recovery support circle", "frequency": "Weekly", "week_number": 2}
        ]
    }
    status, res = make_req("/recovery/plans", method="POST", data=plan_payload, token=token)
    test("Create Structured Recovery Plan", status in (200, 201) and "id" in res, str(res))
    plan_id = res.get("id")

    if plan_id:
        status, res = make_req("/recovery/plans", token=token)
        test("Retrieve Recovery Plans with Steps", status == 200 and isinstance(res, list) and len(res) > 0, str(res))
        if res and res[0].get("steps"):
            first_step_id = res[0]["steps"][0]["id"]
            status, toggle_res = make_req(f"/recovery/plans/{plan_id}/steps/{first_step_id}", method="PATCH", token=token)
            test("Toggle Plan Step Completion", status == 200 and toggle_res.get("completed") is True, str(toggle_res))

    # 16. Self-Assessment Tool (Recognise Pillar)
    assessment_payload = {
        "q1_trigger_situations": "Evenings after long shifts, high-stress deadline weeks",
        "q2_emotional_states": "Loneliness, frustration, anxiety about future",
        "q3_physical_sensations": "Tightness in chest, restlessness in hands",
        "q4_thoughts": "Telling myself 'just one drink will calm things down'",
        "q5_support_people": "Sister Elena, recovery mentor David",
        "q6_motivations": "Reclaiming mental clarity, being present for my family, financial health"
    }
    status, res = make_req("/recovery/self-assessment", method="POST", data=assessment_payload, token=token)
    test("Submit Self-Assessment & Trigger Map", status in (200, 201) and "summary" in res, str(res))

    status, res = make_req("/recovery/self-assessment", token=token)
    test("Retrieve Self-Assessments", status == 200 and isinstance(res, list) and len(res) > 0, str(res))

    # 17. Warning Signs & Prevention (Sustain Pillar)
    warning_payload = {
        "sign_text": "Isolating from evening family calls and skipping routine check-ins",
        "category": "Behavioral",
        "action_plan": "Immediately call mentor David and do a 5-minute grounding walk"
    }
    status, res = make_req("/recovery/warning-signs", method="POST", data=warning_payload, token=token)
    test("Add Relapse Warning Sign", status in (200, 201) and "id" in res, str(res))

    status, res = make_req("/recovery/warning-signs", token=token)
    test("List Relapse Warning Signs", status == 200 and isinstance(res, list) and len(res) > 0, str(res))

    # 18. Family Support Module
    status, res = make_req("/family/resources")
    test("Public Family Education Resources", status == 200 and "topics" in res and len(res["topics"]) >= 8, str(res.keys() if isinstance(res, dict) else ""))

    family_plan_payload = {
        "focus_area": "Partner",
        "communication_plan": "Weekly calm check-in on Sunday afternoon using 'I' statements",
        "boundaries": "No substance use in shared home; clear financial boundary on shared accounts",
        "support_actions": "Attend weekly Al-Anon meetings; maintain personal therapy",
        "crisis_plan": "If intoxication occurs, keep kids safe, call crisis lifeline 988 if unsafe",
        "notes": "Focus on recovery as a marathon, not a sprint."
    }
    status, res = make_req("/family/plan", method="POST", data=family_plan_payload, token=token)
    test("Save Family Communication & Boundary Plan", status in (200, 201) and "status" in res, str(res))

    status, res = make_req("/family/plan", token=token)
    test("Retrieve Family Plan", status == 200 and res.get("focus_area") == "Partner", str(res))

    # 19. Workplace Support Module (Confidential & Public)
    status, res = make_req("/workplace/resources")
    test("Workplace Education & Confidential Resources", status == 200 and "modules" in res and len(res["modules"]) >= 6, str(res.keys() if isinstance(res, dict) else ""))

    # 20. Comprehensive User Analytics Dashboard
    status, res = make_req("/analytics/dashboard", token=token)
    test("Comprehensive Recovery Analytics Dashboard", status == 200 and "checkin_trend" in res and "craving_summary" in res, str(res.keys() if isinstance(res, dict) else ""))

    # 21. Provider Search & Filter
    status, res = make_req("/providers/search?q=Crisis")
    test("Search Providers by Keyword", status == 200 and isinstance(res, list) and len(res) > 0, f"Found {len(res)} providers")

    # 22. Admin Moderation & Overview
    admin_login = {"email": "reclaim.qa.20261123@example.com", "password": "SecurePassword123!"}
    status, res = make_req("/auth/login", method="POST", data=admin_login)
    if status == 200:
        admin_token = res.get("token")
        status, res = make_req("/admin/overview", token=admin_token)
        test("Admin Overview KPIs", status == 200 and "total_users" in res, str(res))

        status, res = make_req("/admin/audit-logs", token=admin_token)
        test("Admin Audit Trail", status == 200 and isinstance(res, list), f"Found {len(res)} logs")
    else:
        test("Admin Login", False, f"Status: {status}, Response: {res}")

    print("=" * 60)
    print(f"VERIFICATION COMPLETE: {passed} PASSED, {failed} FAILED")
    print("=" * 60)

    if failed > 0:
        sys.exit(1)

if __name__ == "__main__":
    run_tests()
