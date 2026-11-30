CREATE TABLE database_instances (
    name TEXT PRIMARY KEY,
    region TEXT NOT NULL,
    model TEXT NOT NULL,
    status TEXT NOT NULL,
    connections INTEGER NOT NULL
);

INSERT INTO database_instances (name, region, model, status, connections) VALUES
    ('orders-primary', 'sa-east-1', 'table', 'online', 42),
    ('events-archive', 'us-east-1', 'document', 'online', 31),
    ('billing-replica', 'sa-east-1', 'table', 'online', 24),
    ('session-store', 'us-east-1', 'kv', 'online', 18),
    ('metrics-ingest', 'eu-west-1', 'timeseries', 'online', 12),
    ('catalog-preview', 'eu-west-1', 'vector', 'paused', 8),
    ('sandbox', 'sa-east-1', 'document', 'paused', 3);
