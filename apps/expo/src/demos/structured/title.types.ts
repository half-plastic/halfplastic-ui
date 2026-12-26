export type TitleProps = {
  /** "Dec 26," or "December". */
  text: string;
  year: string;
  width: number;
};
export type RollProps = { text: string; size: number; color: string; width: number; height: number };
export type AvatarProps = { hidden: boolean };
/** Room round the avatar's glass for its shadow. */
export const AVATAR = 44;
export const AVATAR_ROOM = 12;
export const TITLE_HEIGHT = 44;
