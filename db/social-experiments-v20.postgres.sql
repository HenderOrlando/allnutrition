CREATE UNIQUE INDEX social_deliveries_id_channel ON allnutrition.social_deliveries(id,channel);

CREATE TABLE allnutrition.social_delivery_ads (
  delivery_id TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'meta_ads' CHECK(channel='meta_ads'),
  option_id TEXT NOT NULL,
  asset_id TEXT NOT NULL REFERENCES allnutrition.social_assets(id) ON DELETE RESTRICT,
  generated_asset_id TEXT REFERENCES allnutrition.social_assets(id) ON DELETE RESTRICT,
  group_key TEXT NOT NULL,
  remote_group_id TEXT,
  remote_ad_id TEXT,
  remote_creative_id TEXT,
  state TEXT NOT NULL CHECK(state IN ('queued','preparing','ready','in_review','active','paused','completed','failed','uncertain','blocked','cancelled')),
  data TEXT NOT NULL DEFAULT '{}' CHECK(jsonb_typeof(data::jsonb)='object'),
  version INTEGER NOT NULL DEFAULT 1 CHECK(version>=1),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY(delivery_id,option_id),
  UNIQUE(delivery_id,remote_ad_id),
  FOREIGN KEY(delivery_id,channel) REFERENCES allnutrition.social_deliveries(id,channel) ON DELETE CASCADE
);
CREATE INDEX social_delivery_ads_asset ON allnutrition.social_delivery_ads(asset_id,delivery_id);
CREATE INDEX social_delivery_ads_generated ON allnutrition.social_delivery_ads(generated_asset_id,delivery_id);

ALTER TABLE allnutrition.social_measurements ADD COLUMN option_id TEXT;
ALTER TABLE allnutrition.social_measurements ADD FOREIGN KEY(delivery_id,option_id)
  REFERENCES allnutrition.social_delivery_ads(delivery_id,option_id) ON DELETE RESTRICT;
CREATE INDEX social_measurements_option ON allnutrition.social_measurements(delivery_id,option_id,fetched_at);

CREATE TABLE allnutrition.social_option_batches (
  id TEXT PRIMARY KEY NOT NULL,
  campaign_id TEXT NOT NULL REFERENCES allnutrition.social_campaigns(id) ON DELETE CASCADE,
  thread_id TEXT NOT NULL,
  actor_id TEXT NOT NULL REFERENCES allnutrition.users(id) ON DELETE RESTRICT,
  request_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  data TEXT NOT NULL CHECK(jsonb_typeof(data::jsonb)='object'),
  UNIQUE(actor_id,request_id)
);
CREATE INDEX social_option_batches_campaign ON allnutrition.social_option_batches(campaign_id,actor_id,created_at);
