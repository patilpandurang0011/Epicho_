"""Idempotent demo data seeder for EpiCho.

Run once in Render Shell:
    python seed_demo.py
"""

from app.core.database import SessionLocal
from app.core.security import get_password_hash
from app.models.recipe import Recipe
from app.models.reels import Reel
from app.models.social import Post
from app.models.user import AuthUser, Role, UserAccount, UserRole

DEMO_PASSWORD = "Password123!"

DEMO_USERS = [
    ("foodie@epicho.dev", "demo_foodie", "Aarav Mehta", "foodie"),
    ("creator@epicho.dev", "demo_creator", "Priya Sharma", "creator"),
    ("chef@epicho.dev", "demo_chef", "Chef Vikram Kapoor", "chef"),
    ("restaurant@epicho.dev", "demo_restaurant", "Saffron Table Bistro", "restaurant"),
    ("nutritionist@epicho.dev", "demo_nutritionist", "Dr. Ananya Rao", "nutritionist"),
    ("critic@epicho.dev", "demo_critic", "Rohan Verma", "critic"),
    ("brand@epicho.dev", "demo_brand", "Artisan Spice Co.", "food_brand"),
    ("admin@epicho.dev", "demo_admin", "EpiCho Super Admin", "super_admin"),
]


def seed() -> None:
    db = SessionLocal()
    try:
        password_hash = get_password_hash(DEMO_PASSWORD)
        created_users: dict[str, UserAccount] = {}

        for email, username, full_name, role in DEMO_USERS:
            role_obj = db.query(Role).filter(Role.role_name == role).first()
            if not role_obj:
                role_obj = Role(role_name=role)
                db.add(role_obj)
                db.flush()

            user = db.query(UserAccount).filter(UserAccount.email == email).first()
            if not user:
                user = UserAccount(
                    email=email,
                    username=username,
                    full_name=full_name,
                    role_id=role_obj.role_id,
                    is_verified=True,
                    status="active",
                )
                db.add(user)
                db.flush()
                db.add(AuthUser(id=user.user_id, encrypted_password=password_hash))
                db.add(UserRole(user_id=user.user_id, role_id=role_obj.role_id))
                print(f"Created user: {email} ({role})")
            else:
                auth_user = db.query(AuthUser).filter(AuthUser.id == user.user_id).first()
                if not auth_user:
                    db.add(AuthUser(id=user.user_id, encrypted_password=password_hash))
                elif not auth_user.encrypted_password:
                    auth_user.encrypted_password = password_hash
            created_users[role] = user

        db.commit()

        chef = created_users["chef"]
        creator = created_users["creator"]

        if db.query(Recipe).count() == 0:
            db.add_all([
                Recipe(
                    author_id=chef.user_id,
                    title="Smoked Kashmiri Dum Aloo",
                    description="Baby potatoes simmered in a rich saffron-yogurt gravy with roasted fennel.",
                    cuisine="Indian",
                    prep_time_minutes=20,
                    cook_time_minutes=35,
                    servings=4,
                    difficulty="medium",
                    diet_type="veg",
                    is_published=True,
                ),
                Recipe(
                    author_id=creator.user_id,
                    title="Creamy Garlic Herb Pasta",
                    description="Silky parmesan white sauce tossed with al dente fettuccine and fresh thyme.",
                    cuisine="Italian",
                    prep_time_minutes=10,
                    cook_time_minutes=20,
                    servings=2,
                    difficulty="easy",
                    diet_type="veg",
                    is_published=True,
                ),
            ])
            print("Seeded sample recipes.")

        sample_posts = [
            {
                "author_id": creator.user_id,
                "dish_name": "Creamy White Sauce Pasta",
                "caption": "Smooth, rich garlic-herb sauce finished with aged parmesan.",
                "technique": "Emulsified Pan Sauce",
                "media_url": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=900",
            },
            {
                "author_id": chef.user_id,
                "dish_name": "Charred Tandoori Paneer",
                "caption": "Smoky yogurt-marinated paneer seared over high heat.",
                "technique": "High-Heat Char",
                "media_url": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=900",
            },
            {
                "author_id": created_users["foodie"].user_id,
                "dish_name": "Crispy Masala Dosa",
                "caption": "Golden fermented crepe with spiced potato filling and coconut chutney.",
                "technique": "Cast-Iron Tawa",
                "media_url": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=900",
            },
            {
                "author_id": created_users["nutritionist"].user_id,
                "dish_name": "Mediterranean Quinoa Bowl",
                "caption": "Roasted chickpeas, avocado, tahini drizzle, and charred lemon.",
                "technique": "Sheet-Pan Roast",
                "media_url": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900",
            },
            {
                "author_id": created_users["restaurant"].user_id,
                "dish_name": "Saffron Hyderabadi Biryani",
                "caption": "Slow-cooked dum biryani layered with caramelized onions and mint.",
                "technique": "Dum Pukht",
                "media_url": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=900",
            },
        ]
        for item in sample_posts:
            exists = db.query(Post).filter(Post.dish_name == item["dish_name"]).first()
            if not exists:
                db.add(Post(**item, media_type="image"))
        print("Ensured sample posts.")

        if db.query(Reel).count() == 0:
            db.add(
                Reel(
                    author_id=creator.user_id,
                    title="30-Second Crispy Garlic Chili Oil",
                    caption="Pouring sizzling infused oil over crushed chilies and sesame.",
                    video_url="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
                    thumbnail_url="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600",
                    duration_seconds=30,
                )
            )
            print("Seeded sample reel.")

        db.commit()
        print("Demo seed complete.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
