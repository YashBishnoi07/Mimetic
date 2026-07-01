create extension if not exists vector;

create table personas (
  id uuid primary key default gen_random_uuid(),
  tavus_persona_id text not null,
  name text not null,
  system_prompt text not null,
  replica_id text,
  replica_name text,
  doc_namespace text default 'general',
  created_at timestamptz default now()
);

create table replicas (
  id uuid primary key default gen_random_uuid(),
  tavus_replica_id text not null unique,
  name text not null,
  description text not null,
  thumbnail_url text,
  embedding vector(3072),
  created_at timestamptz default now()
);

create table knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  doc_namespace text not null,
  content text not null,
  embedding vector(3072),
  source text,
  created_at timestamptz default now()
);



create or replace function match_replicas(
  query_embedding vector(3072),
  match_count int default 10
)
returns table (
  id uuid,
  tavus_replica_id text,
  name text,
  description text,
  thumbnail_url text,
  similarity float
)
language sql stable
as $$
  select
    id,
    tavus_replica_id,
    name,
    description,
    thumbnail_url,
    1 - (embedding <=> query_embedding) as similarity
  from replicas
  order by embedding <=> query_embedding
  limit match_count;
$$;

create or replace function match_documents(
  query_embedding vector(3072),
  namespace text,
  match_count int default 5
)
returns table (
  id uuid,
  content text,
  source text,
  similarity float
)
language sql stable
as $$
  select
    id,
    content,
    source,
    1 - (embedding <=> query_embedding) as similarity
  from knowledge_documents
  where doc_namespace = namespace
  order by embedding <=> query_embedding
  limit match_count;
$$;
