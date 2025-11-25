-- Add image_url column to properties table
-- Images are NOT encrypted as they serve as marketing material to attract buyers
ALTER TABLE public.properties 
ADD COLUMN image_url text;

-- Update existing properties with placeholder images
UPDATE public.properties 
SET image_url = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&auto=format&fit=crop'
WHERE image_url IS NULL;