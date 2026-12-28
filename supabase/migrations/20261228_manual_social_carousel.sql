-- Add multi-image carousel support to manual_social_posts
ALTER TABLE public.manual_social_posts
  ADD COLUMN IF NOT EXISTS image_urls text[] DEFAULT '{}'::text[];

UPDATE public.manual_social_posts
SET image_urls = ARRAY[image_url]
WHERE (image_urls IS NULL OR array_length(image_urls, 1) IS NULL)
  AND image_url IS NOT NULL
  AND image_url <> '';

NOTIFY pgrst, 'reload schema';
