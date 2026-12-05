import uuid
from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.rbac import require_role
from app.models.business import (
    BrandCampaign,
    BrandProduct,
    ChefProfile,
    FoodBrandProfile,
)
from app.models.subscription import Subscription
from app.models.user import UserAccount

router = APIRouter(prefix="/business", tags=["Business Subtypes (Chef & Food Brand)"])


class ChefProfileUpdate(BaseModel):
    cuisine_specialties: List[str] = []
    signature_dishes: List[str] = []
    techniques: List[str] = []
    portfolio_url: Optional[str] = None
    bio: Optional[str] = None


class FoodBrandUpdate(BaseModel):
    brand_name: str = Field(min_length=2, max_length=160)
    story: Optional[str] = None
    website_url: Optional[str] = None


class BrandProductCreate(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    category: str = "Pantry"
    description: Optional[str] = None
    ingredients_text: Optional[str] = None
    allergen_info: Optional[str] = None
    image_url: Optional[str] = None
    recipe_suggestion: Optional[str] = None


class BrandCampaignCreate(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    description: Optional[str] = None
    status: str = "active"


def _has_business_pro(user: UserAccount, db: Session) -> bool:
    today = date.today()
    sub = (
        db.query(Subscription)
        .filter(
            Subscription.user_id == user.user_id,
            Subscription.status == "active",
            Subscription.end_date >= today,
        )
        .first()
    )
    if not sub or not sub.plan:
        return False
    return "business" in sub.plan.name.lower()


@router.get("/entitlements")
def get_business_entitlements(
    current_user: UserAccount = Depends(require_role(["business", "restaurant", "nutritionist", "chef", "chefexpert", "food_brand", "admin"])),
    db: Session = Depends(get_db),
):
    is_pro = _has_business_pro(current_user, db)
    return {
        "is_business_pro": is_pro,
        "subtypes": {
            "restaurant": ["Advanced analytics", "Promotions", "Engagement insights"] if is_pro else ["Basic profile", "Digital menu", "Review replies"],
            "nutritionist": ["Appointment management", "Advanced content analytics"] if is_pro else ["Basic profile", "Educational content"],
            "chef": ["Portfolio analytics", "Advanced recipe collections"] if is_pro else ["Basic chef profile", "Signature recipes"],
            "food_brand": ["Product catalogue analytics", "Campaign management"] if is_pro else ["Basic brand profile", "Product catalogue"],
        },
    }


@router.get("/chef/me")
def get_my_chef_profile(
    current_user: UserAccount = Depends(require_role(["business", "chef", "chefexpert", "admin"])),
    db: Session = Depends(get_db),
):
    chef = db.query(ChefProfile).filter(ChefProfile.user_id == current_user.user_id).first()
    if not chef:
        chef = ChefProfile(
            user_id=current_user.user_id,
            cuisine_specialties=["Regional Indian"],
            signature_dishes=[],
            techniques=[],
            verification_status="pending",
        )
        db.add(chef)
        db.commit()
        db.refresh(chef)
    return {
        "chef_id": str(chef.chef_id),
        "cuisine_specialties": chef.cuisine_specialties or [],
        "signature_dishes": chef.signature_dishes or [],
        "techniques": chef.techniques or [],
        "portfolio_url": chef.portfolio_url,
        "bio": chef.bio,
        "verification_status": chef.verification_status,
        "is_pro": _has_business_pro(current_user, db),
    }


@router.put("/chef/me")
def upsert_my_chef_profile(
    req: ChefProfileUpdate,
    current_user: UserAccount = Depends(require_role(["business", "chef", "chefexpert", "admin"])),
    db: Session = Depends(get_db),
):
    chef = db.query(ChefProfile).filter(ChefProfile.user_id == current_user.user_id).first()
    if not chef:
        chef = ChefProfile(user_id=current_user.user_id)
        db.add(chef)
    chef.cuisine_specialties = req.cuisine_specialties
    chef.signature_dishes = req.signature_dishes
    chef.techniques = req.techniques
    chef.portfolio_url = req.portfolio_url
    chef.bio = req.bio
    db.commit()
    db.refresh(chef)
    return {"message": "Chef profile updated.", "chef_id": str(chef.chef_id)}


@router.get("/food-brand/me")
def get_my_food_brand(
    current_user: UserAccount = Depends(require_role(["business", "food_brand", "admin"])),
    db: Session = Depends(get_db),
):
    brand = db.query(FoodBrandProfile).filter(FoodBrandProfile.user_id == current_user.user_id).first()
    if not brand:
        brand = FoodBrandProfile(
            user_id=current_user.user_id,
            brand_name=f"{current_user.full_name} Foods",
            story="",
            verification_status="pending",
        )
        db.add(brand)
        db.commit()
        db.refresh(brand)

    return {
        "brand_id": str(brand.brand_id),
        "brand_name": brand.brand_name,
        "story": brand.story,
        "website_url": brand.website_url,
        "verification_status": brand.verification_status,
        "is_pro": _has_business_pro(current_user, db),
        "products": [
            {
                "product_id": str(p.product_id),
                "name": p.name,
                "category": p.category,
                "description": p.description,
                "ingredients_text": p.ingredients_text,
                "allergen_info": p.allergen_info,
                "image_url": p.image_url,
                "recipe_suggestion": p.recipe_suggestion,
            }
            for p in brand.products
        ],
        "campaigns": [
            {
                "campaign_id": str(c.campaign_id),
                "title": c.title,
                "description": c.description,
                "status": c.status,
            }
            for c in brand.campaigns
        ],
    }


@router.put("/food-brand/me")
def update_my_food_brand(
    req: FoodBrandUpdate,
    current_user: UserAccount = Depends(require_role(["business", "food_brand", "admin"])),
    db: Session = Depends(get_db),
):
    brand = db.query(FoodBrandProfile).filter(FoodBrandProfile.user_id == current_user.user_id).first()
    if not brand:
        brand = FoodBrandProfile(user_id=current_user.user_id, brand_name=req.brand_name)
        db.add(brand)
    brand.brand_name = req.brand_name
    brand.story = req.story
    brand.website_url = req.website_url
    db.commit()
    return {"message": "Food brand profile saved."}


@router.post("/food-brand/products")
def add_brand_product(
    req: BrandProductCreate,
    current_user: UserAccount = Depends(require_role(["business", "food_brand", "admin"])),
    db: Session = Depends(get_db),
):
    brand = db.query(FoodBrandProfile).filter(FoodBrandProfile.user_id == current_user.user_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Create your food brand profile first.")
    product = BrandProduct(
        brand_id=brand.brand_id,
        name=req.name,
        category=req.category,
        description=req.description,
        ingredients_text=req.ingredients_text,
        allergen_info=req.allergen_info,
        image_url=req.image_url,
        recipe_suggestion=req.recipe_suggestion,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return {"product_id": str(product.product_id), "name": product.name}


@router.delete("/food-brand/products/{product_id}")
def delete_brand_product(
    product_id: uuid.UUID,
    current_user: UserAccount = Depends(require_role(["business", "food_brand", "admin"])),
    db: Session = Depends(get_db),
):
    brand = db.query(FoodBrandProfile).filter(FoodBrandProfile.user_id == current_user.user_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found.")
    product = (
        db.query(BrandProduct)
        .filter(BrandProduct.product_id == product_id, BrandProduct.brand_id == brand.brand_id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    db.delete(product)
    db.commit()
    return {"message": "Product removed."}


@router.post("/food-brand/campaigns")
def add_brand_campaign(
    req: BrandCampaignCreate,
    current_user: UserAccount = Depends(require_role(["business", "food_brand", "admin"])),
    db: Session = Depends(get_db),
):
    brand = db.query(FoodBrandProfile).filter(FoodBrandProfile.user_id == current_user.user_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Create your food brand profile first.")
    camp = BrandCampaign(
        brand_id=brand.brand_id,
        title=req.title,
        description=req.description,
        status=req.status,
    )
    db.add(camp)
    db.commit()
    db.refresh(camp)
    return {"campaign_id": str(camp.campaign_id), "title": camp.title}
