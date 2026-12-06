import leonida from '../../data/maps/leonida.json'
import type { MapMeta } from '../../types/map'

/** Metadados do mapa oficial de Leonida (ver public/maps/metadata/SOURCE.md). */
export const LEONIDA_MAP: MapMeta = leonida

/** Endereço dos tiles, respeitando a subpasta de publicação (BASE_URL). */
export const LEONIDA_TILE_URL = `${import.meta.env.BASE_URL}${leonida.tilePath}`
