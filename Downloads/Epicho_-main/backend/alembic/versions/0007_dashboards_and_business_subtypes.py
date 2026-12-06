"""Creator calendar/collaborations and Chef/Food Brand business subtype tables.

Revision ID: 0007_dashboards_subtypes
Revises: 0006_phase3_completion
"""
from alembic import op


revision = "0007_dashboards_subtypes"
down_revision = "0006_phase3_completion"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS public.creator_content_calendar (
            calendar_id uuid PRIMARY KEY,
            user_id uuid NOT NULL REFERENCES public.user_accounts(user_id) ON DELETE CASCADE,
            title varchar NOT NULL,
            content_type varchar NOT NULL DEFAULT 'recipe',
            scheduled_for timestamptz NOT NULL,
            status varchar NOT NULL DEFAULT 'scheduled',
            notes text,
            created_at timestamptz NOT NULL DEFAULT now()
        )
        """
    )
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS public.creator_collaborations (
            collab_id uuid PRIMARY KEY,
            requester_id uuid NOT NULL REFERENCES public.user_accounts(user_id) ON DELETE CASCADE,
            target_user_id uuid REFERENCES public.user_accounts(user_id) ON DELETE SET NULL,
            target_type varchar NOT NULL DEFAULT 'chef',
            title varchar NOT NULL,
            message text NOT NULL,
            status varchar NOT NULL DEFAULT 'pending',
            created_at timestamptz NOT NULL DEFAULT now()
        )
        """
    )
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS public.chef_profiles (
            chef_id uuid PRIMARY KEY,
            user_id uuid NOT NULL UNIQUE REFERENCES public.user_accounts(user_id) ON DELETE CASCADE,
            business_id uuid REFERENCES public.business_profiles(business_id) ON DELETE SET NULL,
            cuisine_specialties varchar[] NOT NULL DEFAULT '{}',
            signature_dishes varchar[] NOT NULL DEFAULT '{}',
            techniques json NOT NULL DEFAULT '[]',
            portfolio_url text,
            bio text,
            verification_status public.verification_status NOT NULL DEFAULT 'pending',
            created_at timestamptz NOT NULL DEFAULT now()
        )
        """
    )
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS public.food_brand_profiles (
            brand_id uuid PRIMARY KEY,
            user_id uuid NOT NULL UNIQUE REFERENCES public.user_accounts(user_id) ON DELETE CASCADE,
            business_id uuid REFERENCES public.business_profiles(business_id) ON DELETE SET NULL,
            brand_name varchar NOT NULL,
            story text,
            website_url text,
            verification_status public.verification_status NOT NULL DEFAULT 'pending',
            created_at timestamptz NOT NULL DEFAULT now()
        )
        """
    )
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS public.brand_products (
            product_id uuid PRIMARY KEY,
            brand_id uuid NOT NULL REFERENCES public.food_brand_profiles(brand_id) ON DELETE CASCADE,
            name varchar NOT NULL,
            category varchar NOT NULL DEFAULT 'Pantry',
            description text,
            ingredients_text text,
            allergen_info varchar,
            image_url text,
            recipe_suggestion text,
            created_at timestamptz NOT NULL DEFAULT now()
        )
        """
    )
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS public.brand_campaigns (
            campaign_id uuid PRIMARY KEY,
            brand_id uuid NOT NULL REFERENCES public.food_brand_profiles(brand_id) ON DELETE CASCADE,
            title varchar NOT NULL,
            description text,
            status varchar NOT NULL DEFAULT 'active',
            start_date date,
            end_date date,
            created_at timestamptz NOT NULL DEFAULT now()
        )
        """
    )


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS public.brand_campaigns")
    op.execute("DROP TABLE IF EXISTS public.brand_products")
    op.execute("DROP TABLE IF EXISTS public.food_brand_profiles")
    op.execute("DROP TABLE IF EXISTS public.chef_profiles")
    op.execute("DROP TABLE IF EXISTS public.creator_collaborations")
    op.execute("DROP TABLE IF EXISTS public.creator_content_calendar")
