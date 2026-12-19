create policy "Product images readable by everyone" on storage.objects for select to anon, authenticated
using (bucket_id = 'product-images');