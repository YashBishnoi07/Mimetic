export type Persona = {
  id: string;
  tavus_persona_id: string;
  name: string;
  system_prompt: string;
  replica_id: string | null;
  replica_name: string | null;
  doc_namespace: string;
  created_at: string;
};
