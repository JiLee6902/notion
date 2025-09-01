-- Bật các extension cần thiết
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- =========================
-- GLOSSARY TRANSLATION SEARCH VECTOR
-- =========================
-- Bước 1: Thêm cột search_vector vào glossary_translation
ALTER TABLE glossary_translation ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Bước 2: Xóa trigger cũ trước khi xóa function
DO $$
    BEGIN
        -- Xóa trigger cũ cho glossary
        IF EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'glossary_search_vector_trigger'
        ) THEN
            DROP TRIGGER glossary_search_vector_trigger ON glossary;
        END IF;

        -- Xóa trigger cũ cho glossary_translation (nếu có)
        IF EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'glossary_translation_search_vector_trigger'
        ) THEN
            DROP TRIGGER glossary_translation_search_vector_trigger ON glossary_translation;
        END IF;
    END
$$;

-- Bước 3: Xóa function cũ sau khi đã xóa trigger
DROP FUNCTION IF EXISTS glossary_search_vector_update() CASCADE;
DROP FUNCTION IF EXISTS glossary_translation_search_vector_update() CASCADE;

-- Bước 4: Tạo function mới cho glossary_translation
CREATE OR REPLACE FUNCTION glossary_translation_search_vector_update()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$$
BEGIN
    -- Update search vector chỉ cho title
    NEW.search_vector := to_tsvector('simple', COALESCE(NEW.title, ''));

    RETURN NEW;
END
$$;

-- Bước 5: Tạo trigger mới cho glossary_translation
CREATE TRIGGER glossary_translation_search_vector_trigger
    BEFORE INSERT OR UPDATE ON glossary_translation
    FOR EACH ROW
EXECUTE FUNCTION glossary_translation_search_vector_update();

-- Bước 6: Populate search_vector cho dữ liệu hiện tại
UPDATE glossary_translation
SET search_vector = to_tsvector('simple', COALESCE(title, ''))
WHERE search_vector IS NULL;

-- Bước 7: Xóa index cũ và tạo index mới
DROP INDEX IF EXISTS idx_glossary_search_vector;
CREATE INDEX IF NOT EXISTS idx_glossary_translation_search_vector ON glossary_translation USING gin (search_vector);

-- Bước 8: Tạo index cho ILIKE query trên title
CREATE INDEX IF NOT EXISTS idx_glossary_translation_title_ilike ON glossary_translation USING gin (title gin_trgm_ops);

-- Bước 9: Các index khác
CREATE INDEX IF NOT EXISTS idx_glossary_translation_title ON glossary_translation (title);
CREATE INDEX IF NOT EXISTS idx_glossary_translation_language ON glossary_translation (language);
CREATE INDEX IF NOT EXISTS idx_glossary_translation_glossary_id ON glossary_translation (glossary_id);
CREATE INDEX IF NOT EXISTS idx_glossary_created_at ON glossary (created_at);
CREATE INDEX IF NOT EXISTS idx_glossary_active ON glossary (active);


-- =========================
-- HANDBOOK SEARCH VECTOR
-- =========================
CREATE OR REPLACE FUNCTION handbook_search_vector_update()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$$
DECLARE
    titles TEXT;
BEGIN
    -- Aggregate titles from all translations
    SELECT string_agg(COALESCE(ht.title, ''), ' ')
    INTO titles
    FROM handbook_translation ht
    WHERE ht.handbook_id = NEW.id;

    -- Update the search vector
    NEW.search_vector := to_tsvector('simple', COALESCE(titles, ''));

    RETURN NEW;
END
$$;

-- Function to update handbook search vector when a translation is modified
CREATE OR REPLACE FUNCTION handbook_translation_search_vector_update()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$$
DECLARE
    parent_handbook_id UUID;
    titles TEXT;
BEGIN
    -- Get the handbook_id
    IF TG_OP = 'DELETE' THEN
        parent_handbook_id := OLD.handbook_id;
    ELSE
        parent_handbook_id := NEW.handbook_id;
    END IF;

    -- Aggregate titles from all translations
    SELECT string_agg(COALESCE(ht.title, ''), ' ')
    INTO titles
    FROM handbook_translation ht
    WHERE ht.handbook_id = parent_handbook_id;

    -- Update the search vector in the handbook table
    UPDATE handbook
    SET search_vector = to_tsvector('simple', COALESCE(titles, ''))
    WHERE id = parent_handbook_id;

    RETURN NULL;
END
$$;

-- Trigger for handbook table
DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'handbook_search_vector_trigger'
        ) THEN
            CREATE TRIGGER handbook_search_vector_trigger
                BEFORE INSERT OR UPDATE ON handbook
                FOR EACH ROW
            EXECUTE FUNCTION handbook_search_vector_update();
        END IF;
    END
$$;

-- Trigger for handbook_translation table
DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'handbook_translation_search_vector_trigger'
        ) THEN
            CREATE TRIGGER handbook_translation_search_vector_trigger
                AFTER INSERT OR UPDATE OR DELETE ON handbook_translation
                FOR EACH ROW
            EXECUTE FUNCTION handbook_translation_search_vector_update();
        END IF;
    END
$$;
CREATE INDEX IF NOT EXISTS idx_handbook_search_vector ON handbook USING gin (search_vector);
CREATE INDEX IF NOT EXISTS idx_handbook_created_at ON handbook (created_at);
CREATE INDEX IF NOT EXISTS idx_handbook_active ON handbook (active);
-- =========================
-- PROFILE TRANSLATION SEARCH VECTOR
-- =========================
-- Bước 1: Thêm cột search_vector vào profile_translation
ALTER TABLE profile_translation ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Bước 2: Xóa trigger cũ trước khi xóa function
DO $$
    BEGIN
        -- Xóa trigger cũ cho profile
        IF EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'profile_search_vector_trigger'
        ) THEN
            DROP TRIGGER profile_search_vector_trigger ON profile;
        END IF;

        -- Xóa trigger cũ cho profile_translation (nếu có)
        IF EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'profile_translation_search_vector_trigger'
        ) THEN
            DROP TRIGGER profile_translation_search_vector_trigger ON profile_translation;
        END IF;
    END
$$;

-- Bước 3: Xóa function cũ sau khi đã xóa trigger
DROP FUNCTION IF EXISTS profile_search_vector_update() CASCADE;
DROP FUNCTION IF EXISTS profile_translation_search_vector_update() CASCADE;

-- Bước 4: Tạo function mới cho profile_translation
CREATE OR REPLACE FUNCTION profile_translation_search_vector_update()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$$
BEGIN
    -- Update search vector chỉ cho name
    NEW.search_vector := to_tsvector('simple', COALESCE(NEW.name, ''));

    RETURN NEW;
END
$$;

-- Bước 5: Tạo trigger mới cho profile_translation
CREATE TRIGGER profile_translation_search_vector_trigger
    BEFORE INSERT OR UPDATE ON profile_translation
    FOR EACH ROW
EXECUTE FUNCTION profile_translation_search_vector_update();

-- Bước 6: Populate search_vector cho dữ liệu hiện tại
UPDATE profile_translation
SET search_vector = to_tsvector('simple', COALESCE(name, ''))
WHERE search_vector IS NULL;

-- Bước 7: Xóa index cũ và tạo index mới
DROP INDEX IF EXISTS idx_profile_search_vector;
CREATE INDEX IF NOT EXISTS idx_profile_translation_search_vector ON profile_translation USING gin (search_vector);

-- Bước 8: Tạo index cho ILIKE query trên name
CREATE INDEX IF NOT EXISTS idx_profile_translation_name_ilike ON profile_translation USING gin (name gin_trgm_ops);

-- Bước 9: Các index khác
CREATE INDEX IF NOT EXISTS idx_profile_translation_name ON profile_translation (name);
CREATE INDEX IF NOT EXISTS idx_profile_translation_language ON profile_translation (language);
CREATE INDEX IF NOT EXISTS idx_profile_translation_profile_id ON profile_translation (profile_id);
CREATE INDEX IF NOT EXISTS idx_profile_created_at ON profile (created_at);
CREATE INDEX IF NOT EXISTS idx_profile_active ON profile (active);

-- =========================
-- PRODUCT SEARCH VECTOR
-- =========================

-- Bước 1: Xóa các trigger và function cũ
DO $$
    BEGIN
        -- Xóa trigger cũ cho product
        IF EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'product_search_vector_trigger'
        ) THEN
            DROP TRIGGER product_search_vector_trigger ON product;
        END IF;

        -- Xóa trigger cũ cho product_translation (nếu có)
        IF EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'product_translation_search_vector_trigger'
        ) THEN
            DROP TRIGGER product_translation_search_vector_trigger ON product_translation;
        END IF;
    END
$$;

-- Bước 2: Xóa function cũ sau khi đã xóa trigger
DROP FUNCTION IF EXISTS product_search_vector_update() CASCADE;
DROP FUNCTION IF EXISTS product_translation_search_vector_update() CASCADE;

-- Bước 3: Xóa search_vector column từ product table (nếu có)
DO $$
    BEGIN
        IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name = 'product' AND column_name = 'search_vector'
        ) THEN
            ALTER TABLE product DROP COLUMN search_vector;
        END IF;
    END
$$;

-- Bước 4: Thêm cột search_vector vào product_translation
ALTER TABLE product_translation ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Bước 5: Tạo function mới cho product_translation
CREATE OR REPLACE FUNCTION product_translation_search_vector_update()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$$
BEGIN
    -- Update search vector chỉ cho cột name
    NEW.search_vector := to_tsvector('simple', COALESCE(NEW.name, ''));

    RETURN NEW;
END
$$;

-- Bước 6: Tạo trigger mới cho product_translation
CREATE TRIGGER product_translation_search_vector_trigger
    BEFORE INSERT OR UPDATE ON product_translation
    FOR EACH ROW
EXECUTE FUNCTION product_translation_search_vector_update();

-- Bước 7: Populate search_vector cho dữ liệu hiện tại
UPDATE product_translation
SET search_vector = to_tsvector('simple', COALESCE(name, ''))
WHERE search_vector IS NULL;

-- Bước 8: Xóa index cũ từ product table
DROP INDEX IF EXISTS idx_product_search_vector;

-- Bước 9: Tạo index mới cho search_vector trên product_translation
CREATE INDEX IF NOT EXISTS idx_product_translation_search_vector ON product_translation USING gin (search_vector);

-- Bước 10: Tạo index cho ILIKE query trên name
CREATE INDEX IF NOT EXISTS idx_product_translation_name_ilike ON product_translation USING gin (name gin_trgm_ops);

-- Bước 11: Các index khác cho product table (giữ nguyên)
CREATE INDEX IF NOT EXISTS idx_product_created_at ON product (created_at);
CREATE INDEX IF NOT EXISTS idx_product_updated_at ON product (updated_at);
CREATE INDEX IF NOT EXISTS idx_product_active ON product (active);
CREATE INDEX IF NOT EXISTS idx_product_category ON product (category);
CREATE INDEX IF NOT EXISTS idx_product_is_picked ON product (is_picked);

-- Bước 12: Các index khác cho product_translation table
CREATE INDEX IF NOT EXISTS idx_product_translation_product_id ON product_translation (product_id);
CREATE INDEX IF NOT EXISTS idx_product_translation_language ON product_translation (language);
CREATE INDEX IF NOT EXISTS idx_product_translation_active ON product_translation (active);
CREATE INDEX IF NOT EXISTS idx_product_translation_name ON product_translation (name);



-- =========================
-- REPOSITORY TRANSLATION SEARCH VECTOR
-- =========================
-- Bước 1: Thêm cột search_vector vào repository_translation
ALTER TABLE repository_translation ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Bước 2: Xóa trigger cũ trước khi xóa function
DO $$
    BEGIN
        -- Xóa trigger cũ cho repository
        IF EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'repository_search_vector_trigger'
        ) THEN
            DROP TRIGGER repository_search_vector_trigger ON repository;
        END IF;

        -- Xóa trigger cũ cho repository_translation (nếu có)
        IF EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'repository_translation_search_vector_trigger'
        ) THEN
            DROP TRIGGER repository_translation_search_vector_trigger ON repository_translation;
        END IF;
    END
$$;

-- Bước 3: Xóa function cũ sau khi đã xóa trigger
DROP FUNCTION IF EXISTS repository_search_vector_update() CASCADE;
DROP FUNCTION IF EXISTS repository_translation_search_vector_update() CASCADE;

-- Bước 4: Tạo function mới cho repository_translation
CREATE OR REPLACE FUNCTION repository_translation_search_vector_update()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$$
BEGIN
    -- Update search vector chỉ cho title
    NEW.search_vector := to_tsvector('simple', COALESCE(NEW.title, ''));

    RETURN NEW;
END
$$;

-- Bước 5: Tạo trigger mới cho repository_translation
CREATE TRIGGER repository_translation_search_vector_trigger
    BEFORE INSERT OR UPDATE ON repository_translation
    FOR EACH ROW
EXECUTE FUNCTION repository_translation_search_vector_update();

-- Bước 6: Populate search_vector cho dữ liệu hiện tại
UPDATE repository_translation
SET search_vector = to_tsvector('simple', COALESCE(title, ''))
WHERE search_vector IS NULL;

-- Bước 7: Xóa index cũ và tạo index mới
DROP INDEX IF EXISTS idx_repository_search_vector;
CREATE INDEX IF NOT EXISTS idx_repository_translation_search_vector ON repository_translation USING gin (search_vector);

-- Bước 8: Tạo index cho ILIKE query trên title
CREATE INDEX IF NOT EXISTS idx_repository_translation_title_ilike ON repository_translation USING gin (title gin_trgm_ops);

-- Bước 9: Các index khác
CREATE INDEX IF NOT EXISTS idx_repository_translation_title ON repository_translation (title);
CREATE INDEX IF NOT EXISTS idx_repository_translation_language ON repository_translation (language);
CREATE INDEX IF NOT EXISTS idx_repository_translation_repository_id ON repository_translation (repository_id);
CREATE INDEX IF NOT EXISTS idx_repository_created_at ON repository (created_at);
CREATE INDEX IF NOT EXISTS idx_repository_active ON repository (active);

-- =========================
-- ARTICLE TRANSLATION SEARCH VECTOR
-- =========================

-- Bước 1: Xóa các trigger và function cũ
DO $$
    BEGIN
        -- Xóa trigger cũ cho article
        IF EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'article_search_vector_trigger'
        ) THEN
            DROP TRIGGER article_search_vector_trigger ON article;
        END IF;

        -- Xóa trigger cũ cho article_translation (nếu có)
        IF EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'translation_article_search_vector_trigger'
        ) THEN
            DROP TRIGGER translation_article_search_vector_trigger ON article_translation;
        END IF;
    END
$$;

-- Bước 2: Xóa function cũ sau khi đã xóa trigger
DROP FUNCTION IF EXISTS article_search_vector_update() CASCADE;
DROP FUNCTION IF EXISTS translation_article_search_vector_update() CASCADE;

-- Bước 3: Xóa search_vector column từ article table (nếu có)
DO $$
    BEGIN
        IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_name = 'article' AND column_name = 'search_vector'
        ) THEN
            ALTER TABLE article DROP COLUMN search_vector;
        END IF;
    END
$$;

-- Bước 4: Thêm cột search_vector vào article_translation (đã có trong entity)
-- ALTER TABLE article_translation ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Bước 5: Tạo function mới cho article_translation
CREATE OR REPLACE FUNCTION translation_article_search_vector_update()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$$
BEGIN
    -- Update search vector chỉ cho title
    NEW.search_vector := to_tsvector('simple', COALESCE(NEW.title, ''));

    RETURN NEW;
END
$$;

-- Bước 6: Tạo trigger mới cho article_translation
CREATE TRIGGER translation_article_search_vector_trigger
    BEFORE INSERT OR UPDATE ON article_translation
    FOR EACH ROW
EXECUTE FUNCTION translation_article_search_vector_update();

-- Bước 7: Populate search_vector cho dữ liệu hiện tại
UPDATE article_translation
SET search_vector = to_tsvector('simple', COALESCE(title, ''))
WHERE search_vector IS NULL;

-- Bước 8: Tạo index mới cho search_vector trên article_translation
CREATE INDEX IF NOT EXISTS idx_article_translation_search_vector ON article_translation USING gin (search_vector);

-- Bước 9: Tạo index cho ILIKE query trên title
CREATE INDEX IF NOT EXISTS idx_article_translation_title_ilike ON article_translation USING gin (title gin_trgm_ops);

-- Bước 10: Các index khác cho article table
CREATE INDEX IF NOT EXISTS idx_article_created_at ON article (created_at);
CREATE INDEX IF NOT EXISTS idx_article_updated_at ON article (updated_at);
CREATE INDEX IF NOT EXISTS idx_article_active ON article (active);
CREATE INDEX IF NOT EXISTS idx_article_original_language ON article (original_language);
CREATE INDEX IF NOT EXISTS idx_article_category_article_id ON article (category_article_id);
-- CREATE INDEX IF NOT EXISTS idx_article_author_article_id ON article (author_article_id);

-- Bước 11: Các index khác cho article_translation table
CREATE INDEX IF NOT EXISTS idx_article_translation_id ON article_translation (article_id);
CREATE INDEX IF NOT EXISTS idx_article_translation_language ON article_translation (language);
CREATE INDEX IF NOT EXISTS idx_article_translation_active ON article_translation (active);
CREATE INDEX IF NOT EXISTS idx_article_translation_title ON article_translation (title);

-- Bước 12: Các index cho tag table
CREATE INDEX IF NOT EXISTS idx_tag_name ON tag (name);
CREATE INDEX IF NOT EXISTS idx_tag_active ON tag (active);


-- =========================
-- CUSTOMER SEARCH VECTOR
-- =========================

-- Bước 1: Thêm cột search_vector vào customer table
ALTER TABLE customer ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Bước 2: Xóa trigger cũ trước khi xóa function
DO $$
    BEGIN
        -- Xóa trigger cũ cho customer (nếu có)
        IF EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'customer_search_vector_trigger'
        ) THEN
            DROP TRIGGER customer_search_vector_trigger ON customer;
        END IF;
    END
$$;

-- Bước 3: Xóa function cũ sau khi đã xóa trigger
DROP FUNCTION IF EXISTS customer_search_vector_update() CASCADE;

-- Bước 4: Tạo function mới cho customer
CREATE OR REPLACE FUNCTION customer_search_vector_update()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$$
BEGIN
    -- Update search vector cho family_name, given_name, username, email
    NEW.search_vector := to_tsvector('simple',
                                     COALESCE(NEW.family_name, '') || ' ' ||
                                     COALESCE(NEW.given_name, '') || ' ' ||
                                     COALESCE(NEW.username, '') || ' ' ||
                                     COALESCE(NEW.email, '')
                         );

    RETURN NEW;
END
$$;

-- Bước 5: Tạo trigger mới cho customer
CREATE TRIGGER customer_search_vector_trigger
    BEFORE INSERT OR UPDATE ON customer
    FOR EACH ROW
EXECUTE FUNCTION customer_search_vector_update();

-- Bước 6: Populate search_vector cho dữ liệu hiện tại
UPDATE customer
SET search_vector = to_tsvector('simple',
                                COALESCE(family_name, '') || ' ' ||
                                COALESCE(given_name, '') || ' ' ||
                                COALESCE(username, '') || ' ' ||
                                COALESCE(email, '')
                    )
WHERE search_vector IS NULL;

-- Bước 7: Tạo index mới cho search_vector trên customer
CREATE INDEX IF NOT EXISTS idx_customer_search_vector ON customer USING gin (search_vector);

-- Bước 8: Tạo index cho ILIKE query trên các trường search chính
CREATE INDEX IF NOT EXISTS idx_customer_family_name_ilike ON customer USING gin (family_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_customer_given_name_ilike ON customer USING gin (given_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_customer_username_ilike ON customer USING gin (username gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_customer_email_ilike ON customer USING gin (email gin_trgm_ops);

-- Bước 9: Các index khác cho customer table
CREATE INDEX IF NOT EXISTS idx_customer_family_name ON customer (family_name);
CREATE INDEX IF NOT EXISTS idx_customer_given_name ON customer (given_name);
CREATE INDEX IF NOT EXISTS idx_customer_username ON customer (username);
CREATE INDEX IF NOT EXISTS idx_customer_email ON customer (email);
CREATE INDEX IF NOT EXISTS idx_customer_created_at ON customer (created_at);
CREATE INDEX IF NOT EXISTS idx_customer_updated_at ON customer (updated_at);
CREATE INDEX IF NOT EXISTS idx_customer_active ON customer (active);



-- =========================
-- NOTIFICATION SEARCH VECTOR
-- =========================
-- CREATE EXTENSION IF NOT EXISTS pg_trgm;
DO $$
    BEGIN
        IF EXISTS (
            SELECT 1 FROM pg_trigger WHERE tgname = 'notification_search_vector_trigger'
        ) THEN
            DROP TRIGGER notification_search_vector_trigger ON notification;
        END IF;
    END
$$;

-- Bước 2: Xóa function cũ sau khi đã xóa trigger
DROP FUNCTION IF EXISTS notification_search_vector_update() CASCADE;

-- Bước 3: Tạo function mới cho notification
CREATE OR REPLACE FUNCTION notification_search_vector_update()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$$
BEGIN
    -- Update search vector cho title và contentHtml
    NEW.search_vector :=
        to_tsvector('simple', COALESCE(NEW.title, '') || ' ' || COALESCE(NEW.content_html, ''));
    RETURN NEW;
END
$$;

-- Bước 4: Tạo trigger mới cho notification
CREATE TRIGGER notification_search_vector_trigger
    BEFORE INSERT OR UPDATE ON notification
    FOR EACH ROW
EXECUTE FUNCTION notification_search_vector_update();

-- Bước 5: Populate search_vector cho dữ liệu hiện tại
UPDATE notification
SET search_vector = to_tsvector('simple', COALESCE(title, '') || ' ' || COALESCE(content_html, ''))
WHERE search_vector IS NULL;

-- Bước 6: Tạo index mới cho search_vector trên notification
CREATE INDEX IF NOT EXISTS idx_notification_search_vector ON notification USING gin (search_vector);

-- Bước 7: Tạo index cho ILIKE query trên title
CREATE INDEX IF NOT EXISTS idx_notification_title_ilike ON notification USING gin (title gin_trgm_ops);
-- Function: cập nhật search_vector cho author_article_translation
CREATE OR REPLACE FUNCTION author_article_translation_search_vector_update()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  locations_txt       text;
  pastime_passion_txt text;
BEGIN
  -- Nối tất cả phần tử chuỗi trong mảng JSON/JSONB 'locations' thành 1 chuỗi
  SELECT COALESCE(string_agg(elem, ' '), '')
    INTO locations_txt
  FROM jsonb_array_elements_text(COALESCE(NEW.locations::jsonb, '[]'::jsonb)) AS elem;

  -- Tương tự cho 'pastimeAndPassion'
  SELECT COALESCE(string_agg(elem, ' '), '')
    INTO pastime_passion_txt
  FROM jsonb_array_elements_text(COALESCE(NEW.pastime_and_passion::jsonb, '[]'::jsonb)) AS elem;

  NEW.search_vector :=
    to_tsvector('simple',
      COALESCE(NEW.name, '') || ' ' ||
      COALESCE(NEW.description, '') || ' ' ||
      COALESCE(NEW.occupation, '') || ' ' ||
      COALESCE(NEW.favorite_era, '') || ' ' ||
      COALESCE(NEW.grail, '') || ' ' ||
      COALESCE(NEW.one_pick_from_collection, '') || ' ' ||
      COALESCE(NEW.hot_take, '') || ' ' ||
      locations_txt || ' ' ||
      pastime_passion_txt
    );

  RETURN NEW;
END
$$;

-- Trigger
DROP TRIGGER IF EXISTS author_article_translation_search_vector_trigger ON author_article_translation;
CREATE TRIGGER author_article_translation_search_vector_trigger
  BEFORE INSERT OR UPDATE ON author_article_translation
  FOR EACH ROW
EXECUTE FUNCTION author_article_translation_search_vector_update();

-- Cập nhật dữ liệu hiện có
UPDATE author_article_translation
SET search_vector = to_tsvector('simple',
  COALESCE(name, '') || ' ' ||
  COALESCE(description, '') || ' ' ||
  COALESCE(occupation, '') || ' ' ||
  COALESCE(favorite_era, '') || ' ' ||
  COALESCE(grail, '') || ' ' ||
  COALESCE(one_pick_from_collection, '') || ' ' ||
  COALESCE(hot_take, '') || ' ' ||
  COALESCE( (SELECT string_agg(elem, ' ')
             FROM jsonb_array_elements_text(COALESCE(locations::jsonb, '[]'::jsonb)) AS elem), '' ) || ' ' ||
  COALESCE( (SELECT string_agg(elem, ' ')
             FROM jsonb_array_elements_text(COALESCE(pastime_and_passion::jsonb, '[]'::jsonb)) AS elem), '' )
)
WHERE search_vector IS NULL;

-- Index GIN cho FTS
CREATE INDEX IF NOT EXISTS idx_author_article_translation_search_vector
  ON author_article_translation USING gin (search_vector);

-- Index GIN trigram cho ILIKE name
CREATE INDEX IF NOT EXISTS idx_author_article_translation_name_ilike
  ON author_article_translation USING gin (name gin_trgm_ops);

-- (Các index khác giữ nguyên)
CREATE INDEX IF NOT EXISTS idx_author_customer_id ON author (customer_id);
CREATE INDEX IF NOT EXISTS idx_author_article_translation_author_id ON author_article_translation (author_id);
CREATE INDEX IF NOT EXISTS idx_author_article_translation_language ON author_article_translation (language);
CREATE INDEX IF NOT EXISTS idx_author_active ON author (active);

-- =========================
-- CATEGORY ARTICLE TRANSLATION SEARCH VECTOR
-- =========================
CREATE OR REPLACE FUNCTION category_article_translation_search_vector_update()
    RETURNS trigger
    LANGUAGE plpgsql
AS $$
BEGIN
    NEW.search_vector :=
        to_tsvector('simple', COALESCE(NEW.name, '') || ' ' || COALESCE(NEW.description, ''));
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS category_article_translation_search_vector_trigger ON category_article_translation;
CREATE TRIGGER category_article_translation_search_vector_trigger
    BEFORE INSERT OR UPDATE ON category_article_translation
    FOR EACH ROW
EXECUTE FUNCTION category_article_translation_search_vector_update();

UPDATE category_article_translation
SET search_vector = to_tsvector('simple', COALESCE(name, '') || ' ' || COALESCE(description, ''))
WHERE search_vector IS NULL;

CREATE INDEX IF NOT EXISTS idx_category_article_translation_search_vector
    ON category_article_translation USING gin (search_vector);

CREATE INDEX IF NOT EXISTS idx_category_article_translation_name_ilike
    ON category_article_translation USING gin (name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_category_article_translation_category_article_id
    ON category_article_translation (category_article_id);

CREATE INDEX IF NOT EXISTS idx_category_article_translation_language
    ON category_article_translation (language);

CREATE INDEX IF NOT EXISTS idx_category_article_translation_name
    ON category_article_translation (name);

CREATE INDEX IF NOT EXISTS idx_category_article_active
    ON category_article (active);

CREATE INDEX IF NOT EXISTS idx_category_article_created_at
    ON category_article (created_at);
