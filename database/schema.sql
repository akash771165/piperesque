-- ============================================================================
-- PipeResque Enterprise Lead-Generation & Off-Page Authority Schema
-- Target: PostgreSQL 15+ / Supabase (Server-Side Service Role Access Only)
-- Domain: https://www.piperesque.com/ | Dispatch Line: +1-877-587-3986
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Call & Conversion Telemetry Events (/api/events via navigator.sendBeacon)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.call_events (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type        TEXT NOT NULL CHECK (
                          event_type IN (
                              'tel_click',
                              'sticky_bar_call',
                              'hero_call_click',
                              'pricing_table_call',
                              'quick_dispatch_submit',
                              'cite_snippet_copy',
                              'cta_click'
                          )
                      ),
    phone_number      TEXT NOT NULL DEFAULT '+18775873986',
    page_path         TEXT NOT NULL,
    placement         TEXT NOT NULL DEFAULT 'content',
    service_slug      TEXT,
    area_slug         TEXT,
    ga4_property_id   TEXT NOT NULL DEFAULT '545324869',
    referrer          TEXT,
    device_type       TEXT NOT NULL DEFAULT 'unknown' CHECK (device_type IN ('mobile', 'tablet', 'desktop', 'unknown')),
    ip_hash           TEXT,
    user_agent_hash   TEXT,
    metadata          JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. Qualified Dispatch Leads (/api/leads via QuickDispatchCard)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.dispatch_leads (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name             TEXT NOT NULL,
    phone                 TEXT NOT NULL,
    email                 TEXT,
    zip_code              TEXT NOT NULL,
    service_slug          TEXT NOT NULL,
    service_label         TEXT NOT NULL,
    area_slug             TEXT,
    urgency               TEXT NOT NULL DEFAULT 'emergency' CHECK (urgency IN ('emergency', 'same_day', 'scheduled')),
    issue_summary         TEXT NOT NULL DEFAULT '',
    source_page           TEXT NOT NULL DEFAULT '/',
    consent_accepted      BOOLEAN NOT NULL DEFAULT TRUE,
    qualification_status  TEXT NOT NULL DEFAULT 'QUALIFIED' CHECK (qualification_status IN ('QUALIFIED', 'OUT_OF_SERVICE_AREA')),
    dispatch_status       TEXT NOT NULL DEFAULT 'NEW' CHECK (dispatch_status IN ('NEW', 'CONTACTED', 'ROUTED', 'SOLD', 'CLOSED')),
    ip_hash               TEXT,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. Off-Page Citations & Backlinks Tracker (Admin Portal Citations Tab)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.citations_backlinks (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    directory_name    TEXT NOT NULL,
    domain            TEXT NOT NULL,
    listing_url       TEXT,
    target_url        TEXT NOT NULL DEFAULT 'https://www.piperesque.com/',
    category          TEXT NOT NULL DEFAULT 'local_citation' CHECK (
                          category IN (
                              'local_citation',
                              'texas_directory',
                              'editorial_backlink',
                              'houston_hoa_realtor',
                              'press_pr',
                              'resource_page'
                          )
                      ),
    anchor_text       TEXT NOT NULL DEFAULT 'PipeResque Houston Plumbing',
    link_type         TEXT NOT NULL DEFAULT 'citation' CHECK (
                          link_type IN ('dofollow', 'nofollow', 'citation', 'unlinked')
                      ),
    status            TEXT NOT NULL DEFAULT 'prospect' CHECK (
                          status IN (
                              'prospect',
                              'outreach_sent',
                              'submitted',
                              'live',
                              'needs_update',
                              'rejected'
                          )
                      ),
    domain_rating     INTEGER NOT NULL DEFAULT 0 CHECK (domain_rating >= 0 AND domain_rating <= 100),
    nap_consistent    BOOLEAN NOT NULL DEFAULT TRUE,
    contact_email     TEXT,
    outreach_date     DATE,
    verified_at       TIMESTAMPTZ,
    notes             TEXT NOT NULL DEFAULT '',
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. Growth Engine Persistent Key-Value Store (GSC, Revenue, SEO Overrides)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.growth_kv_store (
    store_key         TEXT PRIMARY KEY,
    payload           JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. Performance Indexes
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_call_events_created_at ON public.call_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_call_events_page_path ON public.call_events(page_path);
CREATE INDEX IF NOT EXISTS idx_call_events_service_slug ON public.call_events(service_slug);
CREATE INDEX IF NOT EXISTS idx_call_events_area_slug ON public.call_events(area_slug);

CREATE INDEX IF NOT EXISTS idx_dispatch_leads_created_at ON public.dispatch_leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dispatch_leads_zip_code ON public.dispatch_leads(zip_code);
CREATE INDEX IF NOT EXISTS idx_dispatch_leads_status ON public.dispatch_leads(dispatch_status);

CREATE INDEX IF NOT EXISTS idx_citations_backlinks_status ON public.citations_backlinks(status);
CREATE INDEX IF NOT EXISTS idx_citations_backlinks_category ON public.citations_backlinks(category);
CREATE INDEX IF NOT EXISTS idx_citations_backlinks_domain ON public.citations_backlinks(domain);
CREATE INDEX IF NOT EXISTS idx_citations_backlinks_updated_at ON public.citations_backlinks(updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_growth_kv_store_updated_at ON public.growth_kv_store(updated_at DESC);

-- ----------------------------------------------------------------------------
-- 6. Strict Row-Level Security (Block Public/Anon Direct Access)
-- ----------------------------------------------------------------------------
ALTER TABLE public.call_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispatch_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.citations_backlinks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_kv_store ENABLE ROW LEVEL SECURITY;
