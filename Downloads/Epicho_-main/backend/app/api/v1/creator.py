import uuid
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import desc, func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.rbac import get_current_user, require_permission
from app.models.creator import CreatorCalendarItem, CreatorCollaboration
from app.models.discovery import BlogPost
from app.models.recipe import Recipe
from app.models.reels import Reel
from app.models.social import Comment, Follow, Like, Post, PostSave, PostShare, Save
from app.models.user import UserAccount

router = APIRouter(prefix="/creator", tags=["Creator Dashboard"])


class CalendarItemCreate(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    content_type: str = Field(default="recipe")
    scheduled_for: datetime
    status: str = Field(default="scheduled")
    notes: Optional[str] = None


class CalendarItemUpdate(BaseModel):
    status: Optional[str] = None
    scheduled_for: Optional[datetime] = None
    notes: Optional[str] = None


class CollaborationCreate(BaseModel):
    target_type: str = Field(default="chef")
    target_user_id: Optional[uuid.UUID] = None
    title: str = Field(min_length=2, max_length=160)
    message: str = Field(min_length=5, max_length=2000)


class CollaborationStatusUpdate(BaseModel):
    status: str


class AIAssistRequest(BaseModel):
    assist_type: str = Field(default="caption")  # caption, hashtags, recipe_description, blog_title, content_ideas
    topic: str = Field(min_length=2, max_length=300)
    cuisine: Optional[str] = "Indian"


@router.get("/overview")
def get_creator_overview(
    current_user: UserAccount = Depends(require_permission("creator.analytics")),
    db: Session = Depends(get_db),
):
    uid = current_user.user_id

    followers_count = (
        db.query(func.count(Follow.follower_id))
        .filter(Follow.following_id == uid, Follow.status == "accepted")
        .scalar()
        or 0
    )
    following_count = (
        db.query(func.count(Follow.following_id))
        .filter(Follow.follower_id == uid, Follow.status == "accepted")
        .scalar()
        or 0
    )

    recipes = db.query(Recipe).filter(Recipe.author_id == uid).order_by(desc(Recipe.created_at)).all()
    reels = db.query(Reel).filter(Reel.author_id == uid).order_by(desc(Reel.created_at)).all()
    posts = db.query(Post).filter(Post.author_id == uid).order_by(desc(Post.created_at)).all()
    blogs = db.query(BlogPost).filter(BlogPost.author_id == uid).order_by(desc(BlogPost.created_at)).all()

    recipe_ids = [r.recipe_id for r in recipes]
    post_ids = [p.post_id for p in posts]

    recipe_views = sum(r.view_count or 0 for r in recipes)
    reel_views = sum(rl.views_count or 0 for rl in reels)
    total_views = recipe_views + reel_views

    post_likes = (
        db.query(func.count(Like.like_id)).filter(Like.post_id.in_(post_ids)).scalar() or 0
        if post_ids
        else 0
    )
    recipe_likes = (
        db.query(func.count(Like.like_id)).filter(Like.recipe_id.in_(recipe_ids)).scalar() or 0
        if recipe_ids
        else 0
    )
    reel_likes = sum(rl.likes_count or 0 for rl in reels)
    total_likes = post_likes + recipe_likes + reel_likes

    post_comments = (
        db.query(func.count(Comment.comment_id)).filter(Comment.post_id.in_(post_ids)).scalar() or 0
        if post_ids
        else 0
    )
    recipe_comments = (
        db.query(func.count(Comment.comment_id)).filter(Comment.recipe_id.in_(recipe_ids)).scalar() or 0
        if recipe_ids
        else 0
    )
    reel_comments = sum(rl.comments_count or 0 for rl in reels)
    total_comments = post_comments + recipe_comments + reel_comments

    post_shares = (
        db.query(func.count(PostShare.share_id)).filter(PostShare.post_id.in_(post_ids)).scalar() or 0
        if post_ids
        else 0
    )
    recipe_saves = (
        db.query(func.count(Save.recipe_id)).filter(Save.recipe_id.in_(recipe_ids)).scalar() or 0
        if recipe_ids
        else 0
    )
    post_saves = (
        db.query(func.count(PostSave.post_id)).filter(PostSave.post_id.in_(post_ids)).scalar() or 0
        if post_ids
        else 0
    )
    reel_saves = sum(rl.saves_count or 0 for rl in reels)
    total_saves = recipe_saves + post_saves + reel_saves

    recent_followers = (
        db.query(UserAccount)
        .join(Follow, Follow.follower_id == UserAccount.user_id)
        .filter(Follow.following_id == uid, Follow.status == "accepted")
        .order_by(desc(Follow.created_at))
        .limit(10)
        .all()
    )

    return {
        "followers": followers_count,
        "following": following_count,
        "total_views": total_views,
        "recipe_views": recipe_views,
        "reel_views": reel_views,
        "total_likes": total_likes,
        "total_comments": total_comments,
        "total_shares": post_shares,
        "total_saves": total_saves,
        "counts": {
            "recipes": len(recipes),
            "reels": len(reels),
            "posts": len(posts),
            "blogs": len(blogs),
        },
        "top_reels": [
            {
                "reel_id": str(rl.reel_id),
                "title": rl.title,
                "views": rl.views_count or 0,
                "likes": rl.likes_count or 0,
                "comments": rl.comments_count or 0,
            }
            for rl in sorted(reels, key=lambda x: x.views_count or 0, reverse=True)[:5]
        ],
        "top_recipes": [
            {
                "recipe_id": str(r.recipe_id),
                "title": r.title,
                "slug": r.slug,
                "views": r.view_count or 0,
                "status": "Published" if r.is_published else "Draft",
                "moderation_status": r.moderation_status,
            }
            for r in sorted(recipes, key=lambda x: x.view_count or 0, reverse=True)[:5]
        ],
        "recent_followers": [
            {
                "user_id": str(f.user_id),
                "full_name": f.full_name,
                "username": f.username,
            }
            for f in recent_followers
        ],
    }


@router.get("/content")
def get_creator_content(
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    uid = current_user.user_id
    recipes = db.query(Recipe).filter(Recipe.author_id == uid).order_by(desc(Recipe.created_at)).all()
    posts = db.query(Post).filter(Post.author_id == uid).order_by(desc(Post.created_at)).all()
    reels = db.query(Reel).filter(Reel.author_id == uid).order_by(desc(Reel.created_at)).all()
    blogs = db.query(BlogPost).filter(BlogPost.author_id == uid).order_by(desc(BlogPost.created_at)).all()

    return {
        "recipes": [
            {
                "id": str(r.recipe_id),
                "title": r.title,
                "slug": r.slug,
                "status": "published" if r.is_published else "draft",
                "moderation_status": r.moderation_status,
                "views": r.view_count or 0,
                "created_at": r.created_at,
            }
            for r in recipes
        ],
        "posts": [
            {
                "id": str(p.post_id),
                "title": p.dish_name or (p.caption[:60] if p.caption else "Food Post"),
                "status": "published",
                "moderation_status": p.moderation_status,
                "created_at": p.created_at,
            }
            for p in posts
        ],
        "reels": [
            {
                "id": str(rl.reel_id),
                "title": rl.title,
                "status": "published",
                "moderation_status": rl.moderation_status,
                "views": rl.views_count or 0,
                "created_at": rl.created_at,
            }
            for rl in reels
        ],
        "blogs": [
            {
                "id": str(b.blog_id),
                "title": b.title,
                "slug": b.slug,
                "status": "draft" if b.is_draft else "published",
                "moderation_status": b.moderation_status,
                "created_at": b.created_at,
            }
            for b in blogs
        ],
    }


@router.get("/calendar")
def list_calendar(
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(CreatorCalendarItem)
        .filter(CreatorCalendarItem.user_id == current_user.user_id)
        .order_by(CreatorCalendarItem.scheduled_for.asc())
        .all()
    )
    return [
        {
            "calendar_id": str(r.calendar_id),
            "title": r.title,
            "content_type": r.content_type,
            "scheduled_for": r.scheduled_for,
            "status": r.status,
            "notes": r.notes,
        }
        for r in rows
    ]


@router.post("/calendar")
def create_calendar_item(
    req: CalendarItemCreate,
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = CreatorCalendarItem(
        user_id=current_user.user_id,
        title=req.title,
        content_type=req.content_type,
        scheduled_for=req.scheduled_for,
        status=req.status,
        notes=req.notes,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {
        "calendar_id": str(item.calendar_id),
        "title": item.title,
        "content_type": item.content_type,
        "scheduled_for": item.scheduled_for,
        "status": item.status,
        "notes": item.notes,
    }


@router.delete("/calendar/{calendar_id}")
def delete_calendar_item(
    calendar_id: uuid.UUID,
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(CreatorCalendarItem)
        .filter(CreatorCalendarItem.calendar_id == calendar_id, CreatorCalendarItem.user_id == current_user.user_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Calendar item not found.")
    db.delete(item)
    db.commit()
    return {"message": "Calendar item removed."}


@router.post("/ai-assist")
def ai_creator_assist(
    req: AIAssistRequest,
    current_user: UserAccount = Depends(get_current_user),
):
    topic = req.topic.strip()
    cuisine = (req.cuisine or "Culinary").strip()
    suggestions: List[str] = []

    if req.assist_type == "hashtags":
        tag_base = "".join(ch for ch in topic.title() if ch.isalnum())
        cuisine_tag = "".join(ch for ch in cuisine.title() if ch.isalnum())
        suggestions = [
            f"#{tag_base} #{cuisine_tag}Food #EpiChoKitchen #HomeChef #FreshIngredients",
            f"#CookWithMe #{cuisine_tag}Recipes #{tag_base}Recipe #FoodPhotography #NatureFresh",
        ]
    elif req.assist_type == "blog_title":
        suggestions = [
            f"The Craft Behind {topic}: A {cuisine} Kitchen Deep Dive",
            f"How to Master {topic} at Home with Seasonal Ingredients",
            f"5 Common Mistakes When Making {topic} (And How to Fix Them)",
        ]
    elif req.assist_type == "recipe_description":
        suggestions = [
            f"A balanced {cuisine} preparation of {topic}, highlighting fresh aromatics, controlled heat, and approachable home-kitchen steps.",
        ]
    elif req.assist_type == "content_ideas":
        suggestions = [
            f"15-second Reel: The tempering/prep secret for {topic}",
            f"Carousel Post: 3 ingredient swaps to customize {topic}",
            f"Heritage Story: Regional variations of {topic} across {cuisine} kitchens",
        ]
    else:
        suggestions = [
            f"Fresh out of the kitchen: {topic}! Balanced flavors, zero shortcuts. Save this for your next cook.",
            f"Testing a lighter {cuisine} take on {topic} today—let me know how you'd customize it!",
        ]

    return {
        "assist_type": req.assist_type,
        "requires_user_review": True,
        "notice": "Review and edit AI suggestions before publishing.",
        "suggestions": suggestions,
    }


@router.get("/collaborations")
def list_collaborations(
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(CreatorCollaboration)
        .filter(
            (CreatorCollaboration.requester_id == current_user.user_id)
            | (CreatorCollaboration.target_user_id == current_user.user_id)
        )
        .order_by(desc(CreatorCollaboration.created_at))
        .all()
    )
    return [
        {
            "collab_id": str(c.collab_id),
            "target_type": c.target_type,
            "title": c.title,
            "message": c.message,
            "status": c.status,
            "is_outgoing": c.requester_id == current_user.user_id,
            "requester_name": c.requester.full_name if c.requester else "Member",
            "created_at": c.created_at,
        }
        for c in rows
    ]


@router.post("/collaborations")
def create_collaboration(
    req: CollaborationCreate,
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    collab = CreatorCollaboration(
        requester_id=current_user.user_id,
        target_user_id=req.target_user_id,
        target_type=req.target_type,
        title=req.title,
        message=req.message,
        status="pending",
    )
    db.add(collab)
    db.commit()
    db.refresh(collab)
    return {"collab_id": str(collab.collab_id), "status": collab.status}


@router.patch("/collaborations/{collab_id}")
def update_collaboration_status(
    collab_id: uuid.UUID,
    req: CollaborationStatusUpdate,
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    collab = db.query(CreatorCollaboration).filter(CreatorCollaboration.collab_id == collab_id).first()
    if not collab:
        raise HTTPException(status_code=404, detail="Collaboration request not found.")
    if current_user.user_id not in {collab.requester_id, collab.target_user_id}:
        raise HTTPException(status_code=403, detail="Not authorized to update this collaboration.")
    collab.status = req.status
    db.commit()
    return {"collab_id": str(collab.collab_id), "status": collab.status}
