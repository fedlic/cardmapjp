-- Phase 1 i18n: English title/description for blog posts
-- Approved by PON on 2026-12-23. Run in the Supabase SQL Editor
-- (production DB write path is manual in this project).
-- Idempotent: safe to run more than once.

alter table blog_posts add column if not exists title_en text;
alter table blog_posts add column if not exists description_en text;

update blog_posts set
  title_en = 'Where to Buy Pokémon Cards in Tokyo: A Shop Guide by Area',
  description_en = 'A complete guide to Pokémon card shops in Tokyo, area by area — what makes Akihabara, Ikebukuro, Shinjuku and Nakano different, and which shops to visit in each.'
where slug = 'tokyo-pokemon-card-shops';

update blog_posts set
  title_en = 'How to Choose a Yu-Gi-Oh! Specialty Shop',
  description_en = 'A complete guide to finding a Yu-Gi-Oh! shop you can trust — judged on stock, prices, tournaments and buyback, so you can enjoy the game for years.'
where slug = 'yugioh-specialty-shop-guide';

update blog_posts set
  title_en = 'First Time at a Card Shop? A Beginner''s Guide',
  description_en = 'Basic etiquette and how to enjoy your first visit to a trading card shop — what to bring, and how buying, playing and selling your cards works.'
where slug = 'card-shop-beginner-guide';

update blog_posts set
  title_en = 'What Makes a Shop Good for Selling Single Cards',
  description_en = 'How to spot a shop that will give you a fair price for your single cards — the points to check before you sell.'
where slug = 'single-card-buyback-strong-shops';

update blog_posts set
  title_en = 'Starting Magic: The Gathering? Start With the Right Shop',
  description_en = 'For MTG beginners: how to choose the first shop to visit, and how to enjoy each format.'
where slug = 'mtg-starter-shops';

update blog_posts set
  title_en = 'Akihabara Card Shops: The Complete Guide',
  description_en = 'How to explore Akihabara, Japan''s biggest card shop district — what each store does best and how to shop the area efficiently.'
where slug = 'akihabara-card-shops-guide';

update blog_posts set
  title_en = 'Ikebukuro''s Best Card Shops',
  description_en = 'Card shops around Ikebukuro, introduced by what they do best — including the welcoming atmosphere that makes the area popular with women players too.'
where slug = 'ikebukuro-card-shops';

update blog_posts set
  title_en = 'How to Tour Shinjuku''s Card Shops',
  description_en = 'Card shops around Shinjuku Station, split by the east, west and south exits — plus tips for fitting a visit in after work.'
where slug = 'shinjuku-card-shops';

update blog_posts set
  title_en = 'Playing Card Games in Shibuya',
  description_en = 'Card shop picks in the Shibuya area — from curated stores to casual play spaces, and how to enjoy Shibuya''s own take on the hobby.'
where slug = 'shibuya-card-shops';

update blog_posts set
  title_en = 'Osaka Nipponbashi Card Shops Guide',
  description_en = 'How to explore Nipponbashi, western Japan''s biggest card shop district — the appeal of Den Den Town and the shops around it.'
where slug = 'osaka-nipponbashi-card-shops';

update blog_posts set
  title_en = 'Nagoya Osu Card Shops',
  description_en = 'Card shops in Osu, Nagoya — the Chubu region''s biggest otaku culture spot.'
where slug = 'nagoya-osu-card-shops';

update blog_posts set
  title_en = 'Fukuoka Tenjin Card Shops',
  description_en = 'Card shops in Tenjin, Fukuoka — Kyushu''s biggest shopping area, with a local scene that is especially strong in the ONE PIECE Card Game.'
where slug = 'fukuoka-tenjin-card-shops';

update blog_posts set
  title_en = 'Pokémon Cards as a Collection: An Introduction',
  description_en = 'How to enjoy Pokémon cards from a collecting and investment perspective — the basics of condition care and grading.'
where slug = 'pokemon-card-collection';

update blog_posts set
  title_en = 'How to Read Yu-Gi-Oh! Price Spikes',
  description_en = 'How to get ahead of the Yu-Gi-Oh! market — using banlist updates and tournament results to read where prices are going.'
where slug = 'yugioh-market-trends';

update blog_posts set
  title_en = 'MTG: From First Steps to Going Deeper',
  description_en = 'For new Magic: The Gathering players — the steps from learning the rules to choosing a format and building a collection.'
where slug = 'mtg-beginner-to-advanced';

update blog_posts set
  title_en = 'Getting Started With Duel Masters',
  description_en = 'A beginner''s guide to Duel Masters — the rules, tournaments and how to buy your first cards.'
where slug = 'duel-masters-getting-started';

update blog_posts set
  title_en = 'ONE PIECE Card Game Buying Guide',
  description_en = 'How to buy ONE PIECE Card Game products and what to watch out for — when to buy booster boxes and when to buy singles.'
where slug = 'one-piece-card-buying-guide';

update blog_posts set
  title_en = 'Oripa (Mystery Packs): How to Enjoy Them Safely',
  description_en = 'The appeal of oripa — original mystery packs — and what to check before you buy, including how to manage your budget.'
where slug = 'oripa-guide';

update blog_posts set
  title_en = 'Card Storage and Sleeves: The Basics',
  description_en = 'How to protect your cards from damage and deterioration — storage methods and how to choose the right sleeves.'
where slug = 'card-protection-sleeves';

update blog_posts set
  title_en = 'Singles vs. Booster Boxes: Which Should You Buy?',
  description_en = 'The pros and cons of buying single cards versus sealed boxes, and how to choose based on what you are after.'
where slug = 'single-vs-box-buying';
