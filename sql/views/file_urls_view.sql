CREATE MATERIALIZED VIEW file_urls_matview AS
SELECT
    'handbook' AS source_table,
    'thumbnail_url' AS source_column,
    thumbnail_url AS url,
    id AS source_id,
    created_at,
    updated_at
FROM
    handbook
WHERE
    thumbnail_url IS NOT NULL AND thumbnail_url != ''

UNION ALL

SELECT
    'profile' AS source_table,
    'thumbnail_url' AS source_column,
    thumbnail_url AS url,
    id AS source_id,
    created_at,
    updated_at
FROM
    profile
WHERE
    thumbnail_url IS NOT NULL AND thumbnail_url != ''

UNION ALL

SELECT
    'customer' AS source_table,
    'avatar_url' AS source_column,
    avatar_url AS url,
    id AS source_id,
    created_at,
    updated_at
FROM
    customer
WHERE
    avatar_url IS NOT NULL AND avatar_url != '';

CREATE INDEX idx_file_urls_matview_url ON file_urls_matview (url);
