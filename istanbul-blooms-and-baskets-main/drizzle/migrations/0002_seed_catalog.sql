insert into public.categories (slug, name, description, image_url, sort_order) values
  ('meyve-sepetleri', 'Meyve Sepetleri', 'Mevsimin en taze meyveleriyle hazırlanan, göz dolduran hediye sepetleri.', '/__l5e/assets-v1/56588f7a-5ae0-4ccd-813b-5d85d61a79c9/cat-meyve-sepetleri.jpg', 1),
  ('cikolatali-cilekler', 'Çikolatalı Çilekler', 'İri ve taze çileklerin kaliteli çikolatayla buluştuğu el yapımı lezzetler.', '/__l5e/assets-v1/9c01a1c2-c1b4-41fe-8749-6c3409b7301b/cat-cikolatali-cilekler.jpg', 2),
  ('meyve-buketleri', 'Meyve Buketleri', 'Çiçek gibi şekillendirilmiş taze meyvelerle hazırlanan yenilebilir buketler.', '/__l5e/assets-v1/2a41896d-cdac-4501-93cd-1dee157449e5/cat-meyve-buketleri.jpg', 3),
  ('cikolata-kutulari', 'Çikolata Kutuları', 'El yapımı truffle ve pralinlerden oluşan şık çikolata kutuları.', '/__l5e/assets-v1/d1e7d2e2-833f-4285-b68a-002dd5e10faf/cat-cikolata-kutulari.jpg', 4),
  ('hediye-kutulari', 'Hediye Kutuları', 'Gurme lezzetlerle özenle hazırlanmış, her zevke uygun hediye kutuları.', '/__l5e/assets-v1/a73b30e5-3b8a-4719-96d1-d3b6ab437ba8/cat-hediye-kutulari.jpg', 5),
  ('cicek-aranjmanlari', 'Çiçek Aranjmanları', 'Mevsim çiçekleriyle tasarlanan zarif buketler ve aranjmanlar.', '/__l5e/assets-v1/0a43bc80-9dda-4d6a-b276-c0d659b0f01c/cat-cicek-aranjmanlari.jpg', 6),
  ('dogum-gunu-hediyeleri', 'Doğum Günü Hediyeleri', 'Yeni yaşı kutlamanın en tatlı ve en renkli yolu.', '/__l5e/assets-v1/47cb6d9c-3dec-4eb2-9a03-ebcc4be36ebf/cat-dogum-gunu.jpg', 7),
  ('yildonumu-hediyeleri', 'Yıldönümü Hediyeleri', 'Birlikte geçen yılları kutlamak için romantik hediye seçenekleri.', '/__l5e/assets-v1/b12ccd03-79f4-4c94-b4b7-2d46aba3e1fa/cat-yildonumu.jpg', 8),
  ('ozel-gun-hediyeleri', 'Özel Gün Hediyeleri', 'Yeni bebek, geçmiş olsun, tebrik ve tüm özel anlar için seçkin hediyeler.', '/__l5e/assets-v1/3d226789-fd51-4b91-95cd-b6753c401aba/cat-ozel-gun.jpg', 9);

insert into public.products (slug, name, code, price, discount_price, stock, category_id, rating, review_count, is_bestseller, is_new, images, description, created_at) values
  ('tropik-lezzet-meyve-sepeti', 'Tropik Lezzet Meyve Sepeti', 'MS-101', 1249, 1099, 18, (select id from public.categories where slug = 'meyve-sepetleri'), 4.9, 128, true, false, array['/__l5e/assets-v1/646b902a-3d6f-49d3-abc9-2579aea3bf37/p-ms-101.jpg', '/__l5e/assets-v1/ab38d8fa-bf09-49f8-b082-af1ae02b07d0/p-ms-102.jpg', '/__l5e/assets-v1/56588f7a-5ae0-4ccd-813b-5d85d61a79c9/cat-meyve-sepetleri.jpg'], 'Ananas, mango, papaya, kivi, ejder meyvesi ve çarkıfelek gibi egzotik meyvelerle hazırlanan gösterişli bir sepet.

Doğal hasır sepette, saten kurdele ile sunulur. Tüm meyveler teslimat günü seçilir ve yıkanarak yerleştirilir.', now() - interval '0 hours'),
  ('mevsim-meyveleri-hasir-sepet', 'Mevsim Meyveleri Hasır Sepet', 'MS-102', 899, null, 25, (select id from public.categories where slug = 'meyve-sepetleri'), 4.8, 96, true, false, array['/__l5e/assets-v1/ab38d8fa-bf09-49f8-b082-af1ae02b07d0/p-ms-102.jpg', '/__l5e/assets-v1/646b902a-3d6f-49d3-abc9-2579aea3bf37/p-ms-101.jpg', '/__l5e/assets-v1/56588f7a-5ae0-4ccd-813b-5d85d61a79c9/cat-meyve-sepetleri.jpg'], 'Elma, armut, üzüm, portakal ve nar gibi mevsimin en lezzetli meyveleri, beyaz keten örtülü hasır sepette.

Hem ev ziyaretleri hem de geçmiş olsun dilekleri için sade ve şık bir seçenek.', now() - interval '1 hours'),
  ('bitter-cikolatali-cilek-kutusu', 'Bitter Çikolatalı Çilek Kutusu (12 Adet)', 'CC-201', 749, 649, 30, (select id from public.categories where slug = 'cikolatali-cilekler'), 4.9, 214, true, false, array['/__l5e/assets-v1/d6f94f2c-2332-4d9c-ab21-3c07959f383a/p-cc-201.jpg', '/__l5e/assets-v1/6dc7d53d-71ff-431e-a766-21cb1b63fcb4/p-cc-202.jpg', '/__l5e/assets-v1/9c01a1c2-c1b4-41fe-8749-6c3409b7301b/cat-cikolatali-cilekler.jpg'], 'On iki adet iri çilek, yoğun kakaolu bitter çikolataya batırılarak ince çikolata şeritleriyle süslenir.

Şık siyah kutusunda, tek tek kâğıt kalıplarda sunulur. Hazırlandığı gün tüketilmesini öneririz.', now() - interval '2 hours'),
  ('altin-varakli-cikolatali-cilekler', 'Altın Varaklı Çikolatalı Çilekler', 'CC-202', 949, null, 12, (select id from public.categories where slug = 'cikolatali-cilekler'), 5.0, 57, false, true, array['/__l5e/assets-v1/6dc7d53d-71ff-431e-a766-21cb1b63fcb4/p-cc-202.jpg', '/__l5e/assets-v1/d6f94f2c-2332-4d9c-ab21-3c07959f383a/p-cc-201.jpg', '/__l5e/assets-v1/9c01a1c2-c1b4-41fe-8749-6c3409b7301b/cat-cikolatali-cilekler.jpg'], 'Sütlü ve bitter çikolataya batırılan çilekler, yenilebilir altın varak ve altın tozuyla süslenir.

Özel kutlamalar ve unutulmaz sürprizler için gösterişli bir lezzet.', now() - interval '3 hours'),
  ('gokkusagi-meyve-buketi', 'Gökkuşağı Meyve Buketi', 'MB-301', 1149, 999, 14, (select id from public.categories where slug = 'meyve-buketleri'), 4.8, 143, true, false, array['/__l5e/assets-v1/a633e8d2-4775-407f-ab7d-0a677a3e2c59/p-mb-301.jpg', '/__l5e/assets-v1/436ec0c8-dcef-4f2d-bb17-5451a04fb341/p-mb-302.jpg', '/__l5e/assets-v1/2a41896d-cdac-4501-93cd-1dee157449e5/cat-meyve-buketleri.jpg'], 'Çilek, portakal, ananas yıldızları, üzüm, yaban mersini ve kavunla hazırlanan rengârenk bir meyve buketi.

Pastel seramik saksısında sunulur; hem dekoratif hem de lezzetli bir hediyedir.', now() - interval '4 hours'),
  ('cilek-ve-ananas-cicekleri-buketi', 'Çilek ve Ananas Çiçekleri Buketi', 'MB-302', 1049, null, 10, (select id from public.categories where slug = 'meyve-buketleri'), 4.7, 82, false, true, array['/__l5e/assets-v1/436ec0c8-dcef-4f2d-bb17-5451a04fb341/p-mb-302.jpg', '/__l5e/assets-v1/a633e8d2-4775-407f-ab7d-0a677a3e2c59/p-mb-301.jpg', '/__l5e/assets-v1/2a41896d-cdac-4501-93cd-1dee157449e5/cat-meyve-buketleri.jpg'], 'Papatya biçiminde kesilmiş ananas dilimleri ve çikolataya batırılmış çileklerden oluşan zarif bir buket.

Beyaz sepetinde, taze yeşilliklerle birlikte hazırlanır.', now() - interval '5 hours'),
  ('el-yapimi-truffle-cikolata-kutusu', 'El Yapımı Truffle Çikolata Kutusu', 'CK-401', 679, null, 40, (select id from public.categories where slug = 'cikolata-kutulari'), 4.8, 171, true, false, array['/__l5e/assets-v1/337d9a3a-ffbd-415b-9eed-a12aaa161d61/p-ck-401.jpg', '/__l5e/assets-v1/b143af82-94d9-4c2d-b3ad-bb19c266f49f/p-ck-402.jpg', '/__l5e/assets-v1/d1e7d2e2-833f-4285-b68a-002dd5e10faf/cat-cikolata-kutulari.jpg'], 'Kakao, hindistan cevizi ve Antep fıstığıyla kaplanmış el yapımı truffle çikolatalar.

Yuvarlak hediye kutusunda sunulur; kahve yanında keyifle tüketilir.', now() - interval '6 hours'),
  ('spesiyal-pralin-koleksiyonu', 'Spesiyal Pralin Koleksiyonu', 'CK-402', 849, 749, 22, (select id from public.categories where slug = 'cikolata-kutulari'), 4.9, 64, false, true, array['/__l5e/assets-v1/b143af82-94d9-4c2d-b3ad-bb19c266f49f/p-ck-402.jpg', '/__l5e/assets-v1/337d9a3a-ffbd-415b-9eed-a12aaa161d61/p-ck-401.jpg', '/__l5e/assets-v1/d1e7d2e2-833f-4285-b68a-002dd5e10faf/cat-cikolata-kutulari.jpg'], 'Elde boyanmış parlak kabuklu, farklı dolgulara sahip on altı adet spesiyal pralin.

Altın renkli tepsisi ve şık kutusuyla çikolata tutkunlarına özel bir koleksiyon.', now() - interval '7 hours'),
  ('sik-gurme-hediye-kutusu', 'Şık Gurme Hediye Kutusu', 'HK-501', 1399, 1249, 9, (select id from public.categories where slug = 'hediye-kutulari'), 4.9, 48, true, false, array['/__l5e/assets-v1/4a5e3aa5-f1c8-4e4a-bcd9-423764ae8fce/p-hk-501.jpg', '/__l5e/assets-v1/cfe0e6de-5adf-45c8-8e0e-503e66cc5b9a/p-hk-502.jpg', '/__l5e/assets-v1/a73b30e5-3b8a-4719-96d1-d3b6ab437ba8/cat-hediye-kutulari.jpg'], 'Çikolatalar, kavrulmuş kuruyemişler, kuru kayısı ve incir, butik bisküviler ve kuru çiçek buketi tek kutuda.

Fildişi rengi kutusu ve saten kurdelesiyle kurumsal hediyeler için de idealdir.', now() - interval '8 hours'),
  ('kahve-ve-cikolata-keyif-kutusu', 'Kahve ve Çikolata Keyif Kutusu', 'HK-502', 899, null, 16, (select id from public.categories where slug = 'hediye-kutulari'), 4.7, 39, false, true, array['/__l5e/assets-v1/cfe0e6de-5adf-45c8-8e0e-503e66cc5b9a/p-hk-502.jpg', '/__l5e/assets-v1/4a5e3aa5-f1c8-4e4a-bcd9-423764ae8fce/p-hk-501.jpg', '/__l5e/assets-v1/a73b30e5-3b8a-4719-96d1-d3b6ab437ba8/cat-hediye-kutulari.jpg'], 'Taze kavrulmuş çekirdek kahve, seramik kupa, tablet çikolatalar ve çikolata kaplı bademlerden oluşan keyif kutusu.

Kahve severlere düşünceli bir hediye.', now() - interval '9 hours'),
  ('pembe-sakayik-aranjmani', 'Pembe Şakayık Aranjmanı', 'CA-601', 1199, null, 8, (select id from public.categories where slug = 'cicek-aranjmanlari'), 4.9, 73, true, false, array['/__l5e/assets-v1/a07ef3b3-eeec-480f-8f6f-5b7dec156622/p-ca-601.jpg', '/__l5e/assets-v1/693076c0-a6b3-4240-b8a9-eb8535342cb0/p-ca-602.jpg', '/__l5e/assets-v1/0a43bc80-9dda-4d6a-b276-c0d659b0f01c/cat-cicek-aranjmanlari.jpg'], 'Pudra pembesi şakayıklar, şeffaf cam vazosunda taze yeşilliklerle birlikte.

Zarif ve romantik görünümüyle her ortama tazelik katar. Çiçekler teslimat günü hazırlanır.', now() - interval '10 hours'),
  ('beyaz-gul-ve-okaliptus-aranjmani', 'Beyaz Gül ve Okaliptüs Aranjmanı', 'CA-602', 1099, 949, 11, (select id from public.categories where slug = 'cicek-aranjmanlari'), 4.8, 51, false, false, array['/__l5e/assets-v1/693076c0-a6b3-4240-b8a9-eb8535342cb0/p-ca-602.jpg', '/__l5e/assets-v1/a07ef3b3-eeec-480f-8f6f-5b7dec156622/p-ca-601.jpg', '/__l5e/assets-v1/0a43bc80-9dda-4d6a-b276-c0d659b0f01c/cat-cicek-aranjmanlari.jpg'], 'Beyaz güller ve gümüşi okaliptüs dallarıyla hazırlanan sade ve şık bir aranjman.

Mat beyaz seramik vazosunda sunulur.', now() - interval '11 hours'),
  ('dogum-gunu-surpriz-meyve-sepeti', 'Doğum Günü Sürpriz Meyve Sepeti', 'DG-701', 1299, 1149, 13, (select id from public.categories where slug = 'dogum-gunu-hediyeleri'), 4.9, 119, true, false, array['/__l5e/assets-v1/33554de1-aced-4dd3-ae24-d94dcf85c95f/p-dg-701.jpg', '/__l5e/assets-v1/e846989e-15b3-4290-a625-52f83e519a27/p-dg-702.jpg', '/__l5e/assets-v1/47cb6d9c-3dec-4eb2-9a03-ebcc4be36ebf/cat-dogum-gunu.jpg'], 'Taze meyvelerle dolu sepet, pastel balonlar ve pembe kurdeleyle doğum günü sürprizine dönüşüyor.

Ücretsiz hediye notunuzla birlikte teslim edilir.', now() - interval '12 hours'),
  ('mutlu-yillar-cikolatali-cilek-kutusu', 'Mutlu Yıllar Çikolatalı Çilek Kutusu', 'DG-702', 799, null, 20, (select id from public.categories where slug = 'dogum-gunu-hediyeleri'), 4.8, 88, false, true, array['/__l5e/assets-v1/e846989e-15b3-4290-a625-52f83e519a27/p-dg-702.jpg', '/__l5e/assets-v1/33554de1-aced-4dd3-ae24-d94dcf85c95f/p-dg-701.jpg', '/__l5e/assets-v1/47cb6d9c-3dec-4eb2-9a03-ebcc4be36ebf/cat-dogum-gunu.jpg'], 'Renkli şekerlemeler ve pembe çikolatayla süslenmiş on iki adet çikolatalı çilek.

Neşeli kutusuyla doğum günü kutlamalarının yıldızı.', now() - interval '13 hours'),
  ('kirmizi-guller-ve-cikolatali-cilek-seti', 'Kırmızı Güller ve Çikolatalı Çilek Seti', 'YD-801', 1599, 1399, 7, (select id from public.categories where slug = 'yildonumu-hediyeleri'), 5.0, 102, true, false, array['/__l5e/assets-v1/58eea621-6259-42e4-bb72-d1fb2c8fa03e/p-yd-801.jpg', '/__l5e/assets-v1/13b15abe-6c4b-44f8-9c49-ad4d23d3e795/p-yd-802.jpg', '/__l5e/assets-v1/b12ccd03-79f4-4c94-b4b7-2d46aba3e1fa/cat-yildonumu.jpg'], 'Krem kâğıda sarılı kırmızı gül buketi ve bir kutu çikolatalı çilekten oluşan romantik set.

Yıldönümleri ve sevgililer günü için en çok tercih edilen hediyemiz.', now() - interval '14 hours'),
  ('kalp-kutuda-cikolatali-cilekler', 'Kalp Kutuda Çikolatalı Çilekler', 'YD-802', 999, null, 15, (select id from public.categories where slug = 'yildonumu-hediyeleri'), 4.9, 137, true, false, array['/__l5e/assets-v1/13b15abe-6c4b-44f8-9c49-ad4d23d3e795/p-yd-802.jpg', '/__l5e/assets-v1/58eea621-6259-42e4-bb72-d1fb2c8fa03e/p-yd-801.jpg', '/__l5e/assets-v1/b12ccd03-79f4-4c94-b4b7-2d46aba3e1fa/cat-yildonumu.jpg'], 'Kırmızı kalp kutuda, bitter ve beyaz çikolatayla süslenmiş çilekler.

Sevginizi en tatlı hâliyle anlatın.', now() - interval '15 hours'),
  ('yeni-bebek-kutlama-sepeti', 'Yeni Bebek Kutlama Sepeti', 'OG-901', 1349, null, 6, (select id from public.categories where slug = 'ozel-gun-hediyeleri'), 4.9, 34, false, true, array['/__l5e/assets-v1/89a9f4ea-e9ea-4ab0-8d8d-7113ccac5f8f/p-og-901.jpg', '/__l5e/assets-v1/922c9452-646f-443c-9de1-a03faabd1166/p-og-902.jpg', '/__l5e/assets-v1/3d226789-fd51-4b91-95cd-b6753c401aba/cat-ozel-gun.jpg'], 'Taze meyveler, pastel makaronlar, beyaz çiçekler ve sevimli bir peluş ayıcıktan oluşan hoş geldin sepeti.

Yeni anne ve babalara mutluluk dileklerinizi iletin.', now() - interval '16 hours'),
  ('gecmis-olsun-meyve-ve-cicek-sepeti', 'Geçmiş Olsun Meyve ve Çiçek Sepeti', 'OG-902', 1149, 1049, 10, (select id from public.categories where slug = 'ozel-gun-hediyeleri'), 4.8, 45, false, false, array['/__l5e/assets-v1/922c9452-646f-443c-9de1-a03faabd1166/p-og-902.jpg', '/__l5e/assets-v1/89a9f4ea-e9ea-4ab0-8d8d-7113ccac5f8f/p-og-901.jpg', '/__l5e/assets-v1/3d226789-fd51-4b91-95cd-b6753c401aba/cat-ozel-gun.jpg'], 'Portakal, limon ve elma gibi vitamin deposu meyveler; bal, bitki çayı ve taze papatyalarla birlikte.

Acil şifalar dilemenin en düşünceli yolu.', now() - interval '17 hours');
