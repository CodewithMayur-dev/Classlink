INSERT INTO storage.buckets (id, name, public)
VALUES ('notes', 'notes', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Users can upload own notes" ON storage.objects;
CREATE POLICY "Users can upload own notes"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'notes' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Users can view own notes" ON storage.objects;
CREATE POLICY "Users can view own notes"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'notes' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Users can delete own notes" ON storage.objects;
CREATE POLICY "Users can delete own notes"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'notes' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Public can view notes" ON storage.objects;
CREATE POLICY "Public can view notes"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'notes');
