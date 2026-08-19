from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.database import get_db
from app.models.schema import Student, ChatLog, RiskScore, Intervention
from app.schemas.schemas import ChatLogResponse, ChatMessageRequest
from app.ai.mentor_agent import MentorAgent
from app.core.auth import get_current_user

router = APIRouter(prefix="/chat", tags=["Agentic AI Mentor Chat"])

@router.get("/{student_id}", response_model=List[ChatLogResponse])
def get_chat_history(
    student_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    logs = db.query(ChatLog).filter(ChatLog.student_id == student_id).order_by(ChatLog.created_at).all()
    return logs

@router.post("/initiate/{student_id}/{tier}", response_model=ChatLogResponse)
def initiate_chat(
    student_id: str,
    tier: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    latest_risk = db.query(RiskScore).filter(RiskScore.student_id == student.id).order_by(desc(RiskScore.created_at)).first()
    risk_summary = latest_risk.explanation if latest_risk else "standard attendance and academic patterns"

    # AI generates initial outreach message
    ai_response_text, is_escalation, escalation_reason = MentorAgent.generate_response(
        tier=tier,
        student_name=student.name.split()[0],
        student_message="initiate_outreach",
        risk_summary=risk_summary,
        conversation_history=[]
    )

    ai_log = ChatLog(
        student_id=student.id,
        tier=tier,
        message=ai_response_text,
        sender="ai",
        is_escalation=is_escalation
    )
    db.add(ai_log)

    if is_escalation:
        # Create escalation intervention
        intervention = Intervention(
            student_id=student.id,
            intervention_type="Immediate Mentor Escalation & Crisis Support",
            status="in-progress",
            notes=f"[Agentic Guardrail Escalation] Reason: {escalation_reason}",
            assigned_mentor_id=current_user.get("user_id")
        )
        db.add(intervention)

    db.commit()
    db.refresh(ai_log)
    return ai_log

@router.post("/message", response_model=List[ChatLogResponse])
def send_chat_message(
    payload: ChatMessageRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    student = db.query(Student).filter(Student.id == payload.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    latest_risk = db.query(RiskScore).filter(RiskScore.student_id == student.id).order_by(desc(RiskScore.created_at)).first()
    risk_tier = latest_risk.risk_tier if latest_risk else "Green"
    numeric_tier = 3 if risk_tier == "Red" else (2 if risk_tier == "Amber" else 1)
    risk_summary = latest_risk.explanation if latest_risk else "academic courses"

    # Check if thread is already escalated / locked
    escalated_entry = db.query(ChatLog).filter(
        ChatLog.student_id == student.id,
        ChatLog.is_escalation == True
    ).first()

    # 1. Record incoming user message
    user_log = ChatLog(
        student_id=student.id,
        tier=numeric_tier,
        message=payload.message,
        sender=payload.sender,
        is_escalation=False
    )
    db.add(user_log)
    db.commit()
    db.refresh(user_log)

    responses = [user_log]

    # If the sender is 'mentor' or thread is already locked, do not generate automated AI reply
    if payload.sender == "mentor":
        return responses

    if escalated_entry:
        system_locked_log = ChatLog(
            student_id=student.id,
            tier=numeric_tier,
            message="[System Notice: AI agent conversation is paused for this thread because an escalation ticket has been routed to the counselor.]",
            sender="system",
            is_escalation=True
        )
        db.add(system_locked_log)
        db.commit()
        db.refresh(system_locked_log)
        responses.append(system_locked_log)
        return responses

    # 2. Generate Agentic AI Response with guardrails
    ai_response_text, is_escalation, escalation_reason = MentorAgent.generate_response(
        tier=numeric_tier,
        student_name=student.name.split()[0],
        student_message=payload.message,
        risk_summary=risk_summary,
        conversation_history=[]
    )

    ai_log = ChatLog(
        student_id=student.id,
        tier=numeric_tier,
        message=ai_response_text,
        sender="ai",
        is_escalation=is_escalation
    )
    db.add(ai_log)

    if is_escalation:
        # Create priority intervention
        intervention = Intervention(
            student_id=student.id,
            intervention_type="Critical Urgent Counselor Intervention",
            status="in-progress",
            notes=f"[Agentic AI Escalation] {escalation_reason}",
            assigned_mentor_id=current_user.get("user_id")
        )
        db.add(intervention)

    db.commit()
    db.refresh(ai_log)
    responses.append(ai_log)

    return responses
