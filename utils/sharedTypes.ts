import { FocusMode } from "./security";

export type SearchResults = {
  title?: string;
  url: string;
  content: string;
  hostname?: string;
  publishedDate?: string;
};

export type SearchResponseMeta = {
  sources: SearchResults[];
  latencyMs?: number;
  focus?: FocusMode;
};
