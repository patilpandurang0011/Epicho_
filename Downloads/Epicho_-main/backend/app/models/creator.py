import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base


class CreatorCalendarItem(Base):
    __tablename__ = "creator_content_calendar"
    __table_args__ = {"schema": "public"}

    calendar_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("public.user_accounts.user_id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String, nullable=False)
    content_type = Column(String, nullable=False, default="recipe")  # post, reel, recipe, blog
    scheduled_for = Column(DateTime(timezone=True), nullable=False)
    status = Column(String, nullable=False, default="scheduled")  # draft, scheduled, published, archived
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    user = relationship("UserAccount")


class CreatorCollaboration(Base):
    __tablename__ = "creator_collaborations"
    __table_args__ = {"schema": "public"}

    collab_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    requester_id = Column(UUID(as_uuid=True), ForeignKey("public.user_accounts.user_id", ondelete="CASCADE"), nullable=False, index=True)
    target_user_id = Column(UUID(as_uuid=True), ForeignKey("public.user_accounts.user_id", ondelete="SET NULL"), nullable=True)
    target_type = Column(String, nullable=False, default="chef")  # chef, restaurant, nutritionist, creator
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    status = Column(String, nullable=False, default="pending")  # pending, accepted, declined, completed
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    requester = relationship("UserAccount", foreign_keys=[requester_id])
    target_user = relationship("UserAccount", foreign_keys=[target_user_id])
