export type PageProps = {
  item?: string;
  hint: string | null;
  onPoint: (id: string | null) => void;
  narrow: boolean;
  seenSkills: number;
};
