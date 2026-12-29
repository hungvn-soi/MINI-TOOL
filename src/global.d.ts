type Shot = { url: string; left: number; top: number; width: number; height: number }

interface Window {
  api: {
    capture(): Promise<string>
    cancel(): Promise<void>
    crop(rect: { x: number; y: number; w: number; h: number }): Promise<void>
    ready(): Promise<void>
    onShot(cb: (shot: Shot | null) => void): () => void
    onShortcut(cb: () => void): () => void  
    hide(): Promise<void>
    close(): Promise<void>
  }
  
  capture: {
    getShortcut(): Promise<string>
    setShortcut(key: string): Promise<boolean>
  }

}
