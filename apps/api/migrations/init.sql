-- merchants tables: this is the main table that contains all the merchants and their information
CREATE TABLE IF NOT EXISTS merchants (
  pk INTEGER PRIMARY KEY,                                       -- primary key
  id TEXT NOT NULL UNIQUE,                                      -- unique 64 digit hexidentifier for the merchant
  slug TEXT UNIQUE,                                             -- unique url friendly identifier for the merchant (ex: "stripe")
  name TEXT NOT NULL COLLATE NOCASE,                            -- name of the merchant (ex: "Stripe"). collate NOCASE is used to make the search case insensitive.
  logo_path TEXT,                                               -- path of the merchant's logo served by the API
  website TEXT,                                                 -- url of the merchant's website
  country TEXT CHECK(length(country) = 2),                      -- country of the merchant (ex: "US")
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),            -- timestamp of when the merchant was created
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),            -- timestamp of when the merchant was last updated
  deleted_at INTEGER                                            -- timestamp of when the merchant was deleted
);

-- these indexes are used to speed up the queries that are used to search for merchants
CREATE INDEX IF NOT EXISTS idx_merchants_name ON merchants(name) WHERE deleted_at IS NULL;        -- index on the name column (lets us search for merchants by name without having to scan the entire table)
CREATE INDEX IF NOT EXISTS idx_merchants_country ON merchants(country) WHERE deleted_at IS NULL;  -- index on the country column (lets us search for merchants by country without having to scan the entire table)

-- categories table: this is the table that contains all the categories and their information
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY,                                      -- primary key
  name TEXT NOT NULL UNIQUE COLLATE NOCASE                     -- name of the category (ex: "Software"). collate NOCASE is used to make the search case insensitive.
);

-- merchant to categories: since a merchant can have multiple categories, and a category can have multiple merchants, we need a table to join the two tables
CREATE TABLE IF NOT EXISTS merchant_categories (
  merchant_pk INTEGER NOT NULL REFERENCES merchants(pk) ON DELETE CASCADE,  -- links to the merchants table
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE, -- links to the categories table
  PRIMARY KEY (merchant_pk, category_id)                                    -- primary key (combination of the merchant_pk and category_id)
);

-- subscriptions table: this is the table that contains all the subscriptions and their information
CREATE TABLE IF NOT EXISTS subscriptions (
  pk INTEGER PRIMARY KEY,                                                   -- primary key
  id TEXT NOT NULL UNIQUE,                                                  -- unique identifier for the subscription (ex: "netflix_premium")
  merchant_pk INTEGER NOT NULL REFERENCES merchants(pk) ON DELETE CASCADE,  -- links to the merchants table
  name TEXT NOT NULL COLLATE NOCASE,                                        -- name of the subscription (ex: "Netflix Premium"). collate NOCASE is used to make the search case insensitive.
  description TEXT,                                                         -- description of the subscription (ex: "Netflix Premium subscription")
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,         -- links to the categories table
  interval TEXT NOT NULL CHECK(interval IN ('monthly','yearly')),           -- interval of the subscription (ex: "monthly")
  price_cents INTEGER NOT NULL DEFAULT 0,                                   -- price of the subscription in cents (ex: 1000 for $10)
  currency TEXT NOT NULL CHECK(length(currency) = 3),                       -- currency of the subscription (ex: "USD")

  -- these are denormalized caches for FTS (full-text search, a type of search that 
  -- is used to search for text in a column). a denormalized cache is a column that 
  -- is not part of the main table, but is used to store the value of a column that 
  -- is part of the main table. this is used to speed up the queries that are used 
  -- to search for subscriptions. for example, a column that is not part of the main 
  -- table is the merchant_name. to avoid having to join the merchants table to get 
  -- the merchant name, we can store the merchant name in a column here. although 
  -- this is redundant data, it is used to speed up the queries that are used to 
  -- search for subscriptions.
  search_merchant_name TEXT NOT NULL DEFAULT '' COLLATE NOCASE,           -- denormalized cache for the merchant name
  search_category_name TEXT DEFAULT '' COLLATE NOCASE,                    -- denormalized cache for the category name
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),                      -- timestamp of when the subscription was created
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),                      -- timestamp of when the subscription was last updated
  deleted_at INTEGER                                                      -- timestamp of when the subscription was deleted
);

-- these indexes are used to speed up the queries that are used to search for subscriptions.
-- each index is used to speed up a specific query. for example, the idx_subs_merchant index 
-- is used to speed up the query that is used to search for subscriptions by merchant.
-- similarly, the idx_subs_category index is used to speed up the query that is used to 
-- search for subscriptions by category.
CREATE INDEX IF NOT EXISTS idx_subs_merchant ON subscriptions(merchant_pk) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_subs_category ON subscriptions(category_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_subs_interval ON subscriptions(interval) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_subs_currency ON subscriptions(currency) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_subs_price ON subscriptions(price_cents) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_subs_price_currency ON subscriptions(currency, price_cents) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_subs_merchant_interval ON subscriptions(merchant_pk, interval) WHERE deleted_at IS NULL;

-- FTS for autocomplete and search: this is the table that contains the FTS (full-text search) index
-- for the subscriptions table. this is used to speed up the queries that are used to search for 
-- subscriptions. because we anticipate having many subscriptions, we're implementing FTS to speed up the queries.
CREATE VIRTUAL TABLE IF NOT EXISTS subscriptions_fts USING fts5(
  sub_name,                                                                 -- the name of the subscription
  sub_desc,                                                                 -- the description of the subscription
  merchant_name,                                                            -- the name of the merchant
  category_name,                                                            -- the name of the category
  content='subscriptions',                                                  -- the name of the table to index
  content_rowid='pk',                                                       -- the primary key of the subscription
  tokenize='unicode61 remove_diacritics 2',                                 -- the tokenizer to use for the FTS index (how to break text into words)
  prefix='2 3 4'                                                            -- this means the index will be optimized for you to type the first 2, 3, or 4 letters of a word and get instant results (like in an autocomplete search bar) 
);

-- these triggers are used to keep the search_merchant_name and search_category_name columns in sync with the merchants and categories tables
CREATE TRIGGER IF NOT EXISTS subs_set_search_fields_ai AFTER INSERT ON subscriptions BEGIN
  UPDATE subscriptions SET
    search_merchant_name = (SELECT name FROM merchants WHERE pk = NEW.merchant_pk),
    search_category_name = (SELECT name FROM categories WHERE id = NEW.category_id)
  WHERE pk = NEW.pk;
END;

CREATE TRIGGER IF NOT EXISTS subs_set_search_fields_au AFTER UPDATE OF merchant_pk, category_id ON subscriptions BEGIN
  UPDATE subscriptions SET
    search_merchant_name = (SELECT name FROM merchants WHERE pk = NEW.merchant_pk),
    search_category_name = (SELECT name FROM categories WHERE id = NEW.category_id)
  WHERE pk = NEW.pk;
END;

-- these triggers are used to maintain the FTS (full-text search) index
CREATE TRIGGER IF NOT EXISTS subs_fts_ai AFTER INSERT ON subscriptions BEGIN
  INSERT INTO subscriptions_fts(rowid, sub_name, sub_desc, merchant_name, category_name)
  VALUES(NEW.pk, NEW.name, coalesce(NEW.description,''), NEW.search_merchant_name, coalesce(NEW.search_category_name,''));
END;

CREATE TRIGGER IF NOT EXISTS subs_fts_au AFTER UPDATE ON subscriptions BEGIN
  INSERT INTO subscriptions_fts(subscriptions_fts, rowid, sub_name, sub_desc, merchant_name, category_name)
  VALUES('delete', OLD.pk, OLD.name, coalesce(OLD.description,''), OLD.search_merchant_name, coalesce(OLD.search_category_name,''));
  INSERT INTO subscriptions_fts(rowid, sub_name, sub_desc, merchant_name, category_name)
  VALUES(NEW.pk, NEW.name, coalesce(NEW.description,''), NEW.search_merchant_name, coalesce(NEW.search_category_name,''));
END;

CREATE TRIGGER IF NOT EXISTS subs_fts_ad AFTER DELETE ON subscriptions BEGIN
  INSERT INTO subscriptions_fts(subscriptions_fts, rowid, sub_name, sub_desc, merchant_name, category_name)
  VALUES('delete', OLD.pk, OLD.name, coalesce(OLD.description,''), OLD.search_merchant_name, coalesce(OLD.search_category_name,''));
END;

-- these triggers are used to keep the search_merchant_name and search_category_name columns in sync with the merchants and categories tables
CREATE TRIGGER IF NOT EXISTS merch_name_propagate_au AFTER UPDATE OF name ON merchants BEGIN
  UPDATE subscriptions SET search_merchant_name = NEW.name, updated_at = unixepoch()
  WHERE merchant_pk = NEW.pk AND deleted_at IS NULL;
END;

CREATE TRIGGER IF NOT EXISTS cat_name_propagate_au AFTER UPDATE OF name ON categories BEGIN
  UPDATE subscriptions SET search_category_name = NEW.name, updated_at = unixepoch()
  WHERE category_id = NEW.id AND deleted_at IS NULL;
END;


