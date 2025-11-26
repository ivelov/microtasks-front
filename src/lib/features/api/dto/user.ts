import { Skill } from "./skills";

export type User = {
  id: string;

  username: string;

  skills: Skill[];
}
