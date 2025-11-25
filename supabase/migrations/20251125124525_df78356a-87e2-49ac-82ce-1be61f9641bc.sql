-- Drop trigger and function, then recreate with secure search_path
DROP TRIGGER IF EXISTS update_properties_timestamp ON public.properties;
DROP FUNCTION IF EXISTS public.update_properties_updated_at();

CREATE OR REPLACE FUNCTION public.update_properties_updated_at()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recreate trigger
CREATE TRIGGER update_properties_timestamp
  BEFORE UPDATE ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION public.update_properties_updated_at();