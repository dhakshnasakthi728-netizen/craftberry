-- CRAFTBERRY - Migration 004: Product image storage

INSERT INTO storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880,
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/svg+xml'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Product images public read"
ON storage.objects;

CREATE POLICY "Product images public read"
ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Product images owner insert"
ON storage.objects;

CREATE POLICY "Product images owner insert"
ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'product-images'
  AND public.is_owner()
);

DROP POLICY IF EXISTS "Product images owner update"
ON storage.objects;

CREATE POLICY "Product images owner update"
ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id = 'product-images'
  AND public.is_owner()
)
WITH CHECK (
  bucket_id = 'product-images'
  AND public.is_owner()
);

DROP POLICY IF EXISTS "Product images owner delete"
ON storage.objects;

CREATE POLICY "Product images owner delete"
ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'product-images'
  AND public.is_owner()
);