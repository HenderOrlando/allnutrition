CREATE UNIQUE INDEX social_deliveries_id_channel ON social_deliveries(id,channel);

CREATE TABLE social_delivery_ads (
  delivery_id TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'meta_ads' CHECK(channel='meta_ads'),
  option_id TEXT NOT NULL,
  asset_id TEXT NOT NULL REFERENCES social_assets(id) ON DELETE RESTRICT,
  generated_asset_id TEXT REFERENCES social_assets(id) ON DELETE RESTRICT,
  group_key TEXT NOT NULL,
  remote_group_id TEXT,
  remote_ad_id TEXT,
  remote_creative_id TEXT,
  state TEXT NOT NULL CHECK(state IN ('queued','preparing','ready','in_review','active','paused','completed','failed','uncertain','blocked','cancelled')),
  data TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(data)),
  version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY(delivery_id,option_id),
  UNIQUE(delivery_id,remote_ad_id),
  FOREIGN KEY(delivery_id,channel) REFERENCES social_deliveries(id,channel) ON DELETE CASCADE
);
CREATE INDEX social_delivery_ads_asset ON social_delivery_ads(asset_id,delivery_id);
CREATE INDEX social_delivery_ads_generated ON social_delivery_ads(generated_asset_id,delivery_id);

CREATE TABLE social_measurements_v20 (
  id TEXT PRIMARY KEY NOT NULL,
  delivery_id TEXT NOT NULL REFERENCES social_deliveries(id) ON DELETE RESTRICT,
  option_id TEXT,
  query_key TEXT NOT NULL,
  fetched_at TEXT NOT NULL,
  payload_hash TEXT NOT NULL,
  data TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(data)),
  FOREIGN KEY(delivery_id,option_id) REFERENCES social_delivery_ads(delivery_id,option_id) ON DELETE RESTRICT
);
INSERT INTO social_measurements_v20 (id,delivery_id,query_key,fetched_at,payload_hash,data)
  SELECT id,delivery_id,query_key,fetched_at,payload_hash,data FROM social_measurements;
DROP TABLE social_measurements;
ALTER TABLE social_measurements_v20 RENAME TO social_measurements;
CREATE INDEX social_measurements_query ON social_measurements(delivery_id,query_key,fetched_at);
CREATE INDEX social_measurements_option ON social_measurements(delivery_id,option_id,fetched_at);

CREATE TABLE social_option_batches (
  id TEXT PRIMARY KEY NOT NULL,
  campaign_id TEXT NOT NULL REFERENCES social_campaigns(id) ON DELETE CASCADE,
  thread_id TEXT NOT NULL,
  actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  request_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  data TEXT NOT NULL CHECK(json_valid(data) AND json_type(data)='object'),
  UNIQUE(actor_id,request_id)
);
CREATE INDEX social_option_batches_campaign ON social_option_batches(campaign_id,actor_id,created_at);
