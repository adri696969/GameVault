export const COLLECTION_STATUSES = ["pending", "playing", "completed"] as const;

export type CollectionStatus = (typeof COLLECTION_STATUSES)[number];

export interface CollectionItem {
  gameId: string;
  userId: string;
  favorite: boolean;
  status: CollectionStatus;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface CollectionItemInput {
  gameId: string;
  userId: string;
}
