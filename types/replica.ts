export type Replica = {
  id: string;
  tavus_replica_id: string;
  name: string;
  description: string;
  thumbnail_url: string | null;
  similarity?: number;
};
