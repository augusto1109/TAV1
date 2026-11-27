export interface TiledCustomProperty {
  name: string;
  type: 'string' | 'int' | 'float' | 'bool' | 'color' | 'file' | 'object';
  value: string | number | boolean;
}

export type TiledObjectClass =
  | 'PlayerSpawn'
  | 'Checkpoint'
  | 'Chip'
  | 'Panel'
  | 'MovingPlatform'
  | 'Laser'
  | 'KillZone'
  | 'CoreNode';

export interface TiledRawObject {
  id: number;
  name: string;
  type?: string;
  class?: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  point?: boolean;
  properties?: TiledCustomProperty[];
}

export function getTiledProp<T extends string | number | boolean>(
  obj: { properties?: TiledCustomProperty[] | Record<string, unknown> },
  key: string,
  defaultValue: T
): T {
  if (!obj.properties) {
    return defaultValue;
  }
  if (Array.isArray(obj.properties)) {
    const found = obj.properties.find((p) => p.name === key);
    return found !== undefined ? (found.value as T) : defaultValue;
  }
  const dictVal = (obj.properties as Record<string, unknown>)[key];
  return dictVal !== undefined ? (dictVal as T) : defaultValue;
}
