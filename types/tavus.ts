export type TavusPersonaResponse = {
  persona_id: string;
  persona_name: string;
  system_prompt: string;
  pipeline_mode: string;
  default_replica_id?: string;
  created_at: string;
};

export type TavusReplicaResponse = {
  replica_id: string;
  replica_name: string;
  status: string;
  thumbnail_video_url?: string;
  created_at: string;
};

export type TavusConversationResponse = {
  conversation_id: string;
  conversation_url: string;
  status: string;
  persona_id: string;
  replica_id?: string;
  created_at: string;
};

export type ScreenDescription = {
  app: string;
  screenState: string;
  visibleOptions: string[];
  likelyUserGoal: string;
};
