import * as THREE from 'three'

export function isWebGLSupported(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

export function disposeObject3D(root: THREE.Object3D | null | undefined) {
  if (!root) return
  root.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry?.dispose()
      const materials = Array.isArray(child.material) ? child.material : [child.material]
      for (const mat of materials) {
        if (!mat) continue
        for (const key of Object.keys(mat)) {
          const val = (mat as Record<string, unknown>)[key]
          if (val && typeof val === 'object' && 'isTexture' in val) {
            ;(val as THREE.Texture).dispose()
          }
        }
        mat.dispose()
      }
    }
  })
}
