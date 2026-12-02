-- ============================================================================
-- PipeResque Company Admin Panel — PostgreSQL / Supabase Migration
-- Creates RBAC admin users, managed SEO/content pages, CMS blog posts,
-- and immutable audit logs with strict RLS (service-role server access only).
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.admin_users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id        TEXT NOT NULL UNIQUE,
    email           TEXT NOT NULL UNIQUE,
    display_name    TEXT NOT NULL,
    role            TEXT NOT NULL CHECK (role IN ('super_admin', 'editor')),
    password_hash   TEXT NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    failed_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until    TIMESTAMPTZ,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.managed_pages (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    url_path          TEXT NOT NULL UNIQUE,
    section           TEXT NOT NULL CHECK (section IN ('core', 'service', 'location', 'service_area', 'blog')),
    entity_slug       TEXT,
    headline          TEXT,
    summary           TEXT,
    seo_title         TEXT NOT NULL,
    meta_description  TEXT NOT NULL,
    canonical_url     TEXT,
    noindex           BOOLEAN NOT NULL DEFAULT FALSE,
    is_published      BOOLEAN NOT NULL DEFAULT TRUE,
    primary_query     TEXT,
    updated_by        UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.blog_posts (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug              TEXT NOT NULL UNIQUE,
    title             TEXT NOT NULL,
    description       TEXT NOT NULL,
    category          TEXT NOT NULL DEFAULT 'Emergency Plumbing',
    author            TEXT NOT NULL DEFAULT 'PipeResque Editorial',
    reading_time      TEXT NOT NULL DEFAULT '5 min read',
    keywords          TEXT[] NOT NULL DEFAULT '{}',
    introduction      JSONB NOT NULL DEFAULT '[]'::jsonb,
    sections          JSONB NOT NULL DEFAULT '[]'::jsonb,
    faqs              JSONB NOT NULL DEFAULT '[]'::jsonb,
    seo_title         TEXT,
    seo_description   TEXT,
    canonical_url     TEXT,
    status            TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
    published_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by        UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id        UUID REFERENCES public.admin_users(id) ON DELETE SET NULL,
    actor_email     TEXT NOT NULL,
    actor_role      TEXT NOT NULL,
    action          TEXT NOT NULL,
    resource_type   TEXT NOT NULL,
    resource_id     TEXT NOT NULL,
    summary         TEXT NOT NULL,
    client_ip_hash  TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_managed_pages_section ON public.managed_pages(section);
CREATE INDEX IF NOT EXISTS idx_managed_pages_updated_at ON public.managed_pages(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_blog_posts_status_pub ON public.blog_posts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_created_at ON public.admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_actor ON public.admin_audit_logs(actor_email);

-- Lock down all admin tables via RLS so anon/public browser keys have zero access
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.managed_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
