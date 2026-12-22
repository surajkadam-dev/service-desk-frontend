import {
  fetchAssets,
  saveAsset,
  moveAsset,
  fetchAssetHistory,
  fetchAssetIncidents,
} from '@/store/slices/assetSlice'

// Preserve endpoint names for existing integration callers.
export const assetApi = {
  endpoints: {
    assets: { initiate: (params) => fetchAssets(params) },
    saveAsset: { initiate: (body) => saveAsset(body) },
    moveAsset: { initiate: (body) => moveAsset(body) },
    assetHistory: { initiate: (id) => fetchAssetHistory(id) },
    incidents: { initiate: (id) => fetchAssetIncidents(id) },
  },
}
