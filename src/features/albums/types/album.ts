export type AlbumType =
  | "pre-wedding"
  | "wedding"
  | "engagement"
  | "graduation";

export interface AlbumItem {
  id: string;
  title: string;
  type: AlbumType;
  imageUrl: string;
}
