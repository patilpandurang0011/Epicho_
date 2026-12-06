import uuid
from datetime import date, timedelta
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.rbac import ensure_owner_or_permission, get_current_user, require_permission
from app.models.planning import GroceryList, GroceryListItem, Ingredient, MealPlan, PantryItem
from app.models.recipe import Recipe
from app.models.user import UserAccount
from app.schemas.planning import (
    GroceryItemCreate,
    GroceryItemResponse,
    GroceryItemUpdate,
    GroceryListResponse,
    PantryItemCreate,
    PantryItemResponse,
)

router = APIRouter(prefix="/grocery", tags=["Manual Grocery & Pantry"])

def _add_or_merge_item(
    grocery_list: GroceryList,
    ingredient_id: uuid.UUID,
    quantity: float,
    unit: str,
    db: Session,
) -> GroceryListItem:
    """Keep one grocery row per ingredient and unit in a user's list."""
    existing = (
        db.query(GroceryListItem)
        .filter(
            GroceryListItem.list_id == grocery_list.list_id,
            GroceryListItem.ingredient_id == ingredient_id,
            GroceryListItem.unit.ilike(unit),
        )
        .first()
    )
    if existing:
        existing.quantity = float(existing.quantity) + quantity
        return existing
    item = GroceryListItem(
        list_id=grocery_list.list_id,
        ingredient_id=ingredient_id,
        quantity=quantity,
        unit=unit,
        purchased=False,
    )
    db.add(item)
    db.flush()
    return item


def _serialize_grocery_list(grocery_list: GroceryList, db: Session, pantry_ids: set | None = None) -> GroceryListResponse:
    pantry_ids = pantry_ids or set()
    items_res = []
    for it in grocery_list.items:
        ing = it.ingredient or db.query(Ingredient).filter(Ingredient.ingredient_id == it.ingredient_id).first()
        ing_name = ing.name if ing else "Ingredient"
        cat = ing.category if ing else "General"
        items_res.append(
            GroceryItemResponse(
                item_id=it.item_id,
                ingredient_name=ing_name,
                category=cat,
                quantity=float(it.quantity),
                unit=it.unit,
                purchased=it.purchased,
                in_pantry=it.ingredient_id in pantry_ids,
            )
        )
    return GroceryListResponse(
        list_id=grocery_list.list_id,
        plan_id=grocery_list.plan_id,
        fulfillment_status=grocery_list.fulfillment_status,
        items=items_res,
    )


def _get_or_create_current_list(user: UserAccount, db: Session) -> GroceryList:
    today = date.today()
    plan = (
        db.query(MealPlan)
        .filter(MealPlan.user_id == user.user_id, MealPlan.end_date >= today)
        .order_by(MealPlan.start_date.desc())
        .first()
    )
    if not plan:
        plan = MealPlan(
            user_id=user.user_id,
            plan_name="Manual Grocery Plan",
            week_start=today,
            start_date=today,
            end_date=today + timedelta(days=7),
        )
        db.add(plan)
        db.flush()

    grocery_list = db.query(GroceryList).filter(GroceryList.plan_id == plan.plan_id).first()
    if not grocery_list:
        grocery_list = GroceryList(plan_id=plan.plan_id, fulfillment_status="active")
        db.add(grocery_list)
        db.commit()
        db.refresh(grocery_list)
    return grocery_list


@router.get("/current", response_model=GroceryListResponse)
def get_current_grocery_list(
    current_user: UserAccount = Depends(require_permission("grocery.manage_own")),
    db: Session = Depends(get_db),
):
    grocery_list = _get_or_create_current_list(current_user, db)
    pantry_ids = {p.ingredient_id for p in db.query(PantryItem).filter(PantryItem.user_id == current_user.user_id).all()}
    return _serialize_grocery_list(grocery_list, db, pantry_ids)


@router.post("/items", response_model=GroceryItemResponse)
def add_manual_grocery_item(
    req: GroceryItemCreate,
    current_user: UserAccount = Depends(require_permission("grocery.manage_own")),
    db: Session = Depends(get_db),
):
    grocery_list = _get_or_create_current_list(current_user, db)
    ing = db.query(Ingredient).filter(Ingredient.name.ilike(req.ingredient_name.strip())).first()
    if not ing:
        ing = Ingredient(
            name=req.ingredient_name.strip(),
            category=req.category or "General",
            calories_per_unit=0,
            standard_unit=req.unit or "unit",
        )
        db.add(ing)
        db.flush()

    unit = req.unit or ing.standard_unit
    it = _add_or_merge_item(grocery_list, ing.ingredient_id, max(0.01, req.quantity), unit, db)
    db.commit()
    db.refresh(it)
    return GroceryItemResponse(
        item_id=it.item_id,
        ingredient_name=ing.name,
        category=ing.category,
        quantity=float(it.quantity),
        unit=it.unit,
        purchased=it.purchased,
        in_pantry=False,
    )


@router.patch("/items/{item_id}", response_model=GroceryItemResponse)
def update_grocery_item(
    item_id: uuid.UUID,
    req: GroceryItemUpdate,
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(GroceryListItem).filter(GroceryListItem.item_id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found.")
    ensure_owner_or_permission(current_user, item.grocery_list.plan.user_id, "user.manage", db)
    if req.quantity is not None:
        item.quantity = max(0.01, req.quantity)
    if req.unit is not None:
        item.unit = req.unit
    if req.purchased is not None:
        item.purchased = req.purchased
    db.commit()
    db.refresh(item)
    ing = item.ingredient
    cat = ing.category if ing else "General"
    return GroceryItemResponse(
        item_id=item.item_id,
        ingredient_name=ing.name if ing else "Ingredient",
        category=cat,
        quantity=float(item.quantity),
        unit=item.unit,
        purchased=item.purchased,
        in_pantry=False,
    )


@router.delete("/items/{item_id}")
def delete_grocery_item(
    item_id: uuid.UUID,
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(GroceryListItem).filter(GroceryListItem.item_id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found.")
    ensure_owner_or_permission(current_user, item.grocery_list.plan.user_id, "user.manage", db)
    db.delete(item)
    db.commit()
    return {"message": "Grocery item removed."}


@router.post("/generate/{plan_id}", response_model=GroceryListResponse)
def generate_grocery_list(
    plan_id: uuid.UUID,
    subtract_pantry: bool = Query(True),
    current_user: UserAccount = Depends(require_permission("grocery.manage_own")),
    db: Session = Depends(get_db),
):
    plan = db.query(MealPlan).filter(MealPlan.plan_id == plan_id, MealPlan.user_id == current_user.user_id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Meal plan not found.")

    grocery_list = db.query(GroceryList).filter(GroceryList.plan_id == plan_id).first()
    if not grocery_list:
        grocery_list = GroceryList(plan_id=plan_id, fulfillment_status="draft")
        db.add(grocery_list)
        db.flush()
    else:
        db.query(GroceryListItem).filter(GroceryListItem.list_id == grocery_list.list_id).delete()
        db.flush()

    pantry_map = {}
    if subtract_pantry:
        for p in db.query(PantryItem).filter(PantryItem.user_id == current_user.user_id).all():
            key = (p.ingredient_id, p.unit.strip().casefold())
            pantry_map[key] = pantry_map.get(key, 0.0) + float(p.quantity)

    aggregated = {}
    for item in plan.items:
        recipe = item.recipe
        if not recipe:
            continue
        servings_mult = item.servings / max(recipe.servings or 2, 1)
        for rec_ing in recipe.ingredients:
            unit = rec_ing.unit.strip()
            key = (rec_ing.ingredient_id, unit.casefold())
            qty = float(rec_ing.quantity) * servings_mult
            if key not in aggregated:
                aggregated[key] = {"quantity": qty, "unit": unit}
            else:
                aggregated[key]["quantity"] += qty

    items_res = []
    for (ing_id, unit_key), data in aggregated.items():
        needed = data["quantity"]
        pantry_avail = pantry_map.get((ing_id, unit_key), 0.0)
        final_qty = max(0.0, needed - pantry_avail) if subtract_pantry else needed
        if final_qty <= 0:
            continue
        it = _add_or_merge_item(grocery_list, ing_id, round(final_qty, 2), data["unit"], db)
        ing = db.query(Ingredient).filter(Ingredient.ingredient_id == ing_id).first()
        ing_name = ing.name if ing else "Ingredient"
        cat = ing.category if ing else "General"
        items_res.append(
            GroceryItemResponse(
                item_id=it.item_id,
                ingredient_name=ing_name,
                category=cat,
                quantity=float(it.quantity),
                unit=it.unit,
                purchased=it.purchased,
                in_pantry=pantry_avail > 0,
            )
        )

    db.commit()
    return GroceryListResponse(
        list_id=grocery_list.list_id,
        plan_id=plan.plan_id,
        fulfillment_status=grocery_list.fulfillment_status,
        items=items_res,
    )


@router.post("/from-recipe/{recipe_id}", response_model=GroceryListResponse)
def generate_grocery_from_recipe(
    recipe_id: uuid.UUID,
    servings: int = Query(2, ge=1),
    current_user: UserAccount = Depends(require_permission("grocery.manage_own")),
    db: Session = Depends(get_db),
):
    recipe = db.query(Recipe).filter(Recipe.recipe_id == recipe_id).first()
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found.")

    today = date.today()
    plan = (
        db.query(MealPlan)
        .filter(MealPlan.user_id == current_user.user_id, MealPlan.end_date >= today)
        .first()
    )
    if not plan:
        plan = MealPlan(
            user_id=current_user.user_id,
            plan_name="Quick Recipe Grocery Plan",
            week_start=today,
            start_date=today,
            end_date=today + timedelta(days=7),
        )
        db.add(plan)
        db.flush()

    grocery_list = db.query(GroceryList).filter(GroceryList.plan_id == plan.plan_id).first()
    if not grocery_list:
        grocery_list = GroceryList(plan_id=plan.plan_id, fulfillment_status="active")
        db.add(grocery_list)
        db.flush()

    mult = servings / max(recipe.servings or 2, 1)
    items_res = []
    for rec_ing in recipe.ingredients:
        qty = round(float(rec_ing.quantity) * mult, 2)
        it = _add_or_merge_item(grocery_list, rec_ing.ingredient_id, qty, rec_ing.unit, db)
        ing_name = rec_ing.ingredient_name
        cat = rec_ing.ingredient.category if rec_ing.ingredient else "General"
        items_res.append(
            GroceryItemResponse(
                item_id=it.item_id,
                ingredient_name=ing_name,
                category=cat,
                quantity=float(it.quantity),
                unit=it.unit,
                purchased=it.purchased,
                in_pantry=False,
            )
        )
    db.commit()
    return GroceryListResponse(
        list_id=grocery_list.list_id,
        plan_id=plan.plan_id,
        fulfillment_status=grocery_list.fulfillment_status,
        items=items_res,
    )


@router.patch("/items/{item_id}/toggle")
def toggle_grocery_item(
    item_id: uuid.UUID,
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(GroceryListItem).filter(GroceryListItem.item_id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found.")
    ensure_owner_or_permission(current_user, item.grocery_list.plan.user_id, "user.manage", db)
    item.purchased = not item.purchased
    db.commit()
    return {"purchased": item.purchased}


@router.get("/pantry", response_model=List[PantryItemResponse])
def get_pantry(
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    items = db.query(PantryItem).filter(PantryItem.user_id == current_user.user_id).all()
    return [
        PantryItemResponse(
            pantry_id=p.pantry_id,
            ingredient_name=p.ingredient.name if p.ingredient else "Ingredient",
            category=p.ingredient.category if p.ingredient else "Pantry",
            quantity=float(p.quantity),
            unit=p.unit,
            expiry_date=p.expiry_date,
        )
        for p in items
    ]


@router.post("/pantry", response_model=PantryItemResponse)
def add_pantry_item(
    req: PantryItemCreate,
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ing = db.query(Ingredient).filter(Ingredient.name.ilike(req.ingredient_name)).first()
    if not ing:
        ing = Ingredient(name=req.ingredient_name, category="Pantry", calories_per_unit=50, standard_unit=req.unit)
        db.add(ing)
        db.flush()

    pantry_item = PantryItem(
        user_id=current_user.user_id,
        ingredient_id=ing.ingredient_id,
        quantity=req.quantity,
        unit=req.unit,
        expiry_date=req.expiry_date,
    )
    db.add(pantry_item)
    db.commit()
    db.refresh(pantry_item)
    return PantryItemResponse(
        pantry_id=pantry_item.pantry_id,
        ingredient_name=ing.name,
        category=ing.category,
        quantity=float(pantry_item.quantity),
        unit=pantry_item.unit,
        expiry_date=pantry_item.expiry_date,
    )


@router.delete("/pantry/{pantry_id}")
def delete_pantry_item(
    pantry_id: uuid.UUID,
    current_user: UserAccount = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    p = db.query(PantryItem).filter(PantryItem.pantry_id == pantry_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Pantry item not found.")
    ensure_owner_or_permission(current_user, p.user_id, "user.manage", db)
    db.delete(p)
    db.commit()
    return {"message": "Removed from pantry."}
