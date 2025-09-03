
export interface Composition {
  direction: string[];
  angle: string;
  framing: string;
  layout: string[];
  lighting: string[];
}

export interface Scene {
  id: string;
  sceneNumber: number;
  image: string | null;
  composition: Composition;
  action: string;
  dialogue: string;
  [key: string]: any; // For custom columns
}
