-- API keys passam a ser armazenadas como hash SHA-256 (hex, 64 chars),
-- não em texto puro. Amplia a coluna para caber o hash.
ALTER TABLE tb_users MODIFY api_key VARCHAR(64) NOT NULL;
