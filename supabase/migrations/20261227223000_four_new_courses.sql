-- Certificates for four new library courses. It only adds rows, and leaves a row alone if a super admin already made one with the same id.
INSERT INTO public.certificate_catalog (id, kind, title, summary, terms, cases, quiz) VALUES
  ('technical-seo', 'course', 'Technical SEO', 'Lesson, 15 flashcards, 3 case studies and a 10-question quiz', 15, 3, 10),
  ('ecommerce-retail-ads', 'course', 'E-commerce & Retail Ads', 'Lesson, 15 flashcards, 3 case studies and a 10-question quiz', 15, 3, 10),
  ('programmatic-advertising', 'course', 'Programmatic Advertising', 'Lesson, 15 flashcards, 3 case studies and a 10-question quiz', 15, 3, 10),
  ('google-analytics-4', 'course', 'Google Analytics 4 (GA4)', 'Lesson, 15 flashcards, 3 case studies and a 10-question quiz', 15, 3, 10)
ON CONFLICT (id) DO NOTHING;
