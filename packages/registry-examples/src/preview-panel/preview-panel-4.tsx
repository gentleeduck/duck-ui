import { PreviewPanel } from '@gentleduck/registry-ui/preview-panel'

export default function PreviewPanel4() {
  return (
    <PreviewPanel maxHeight="400px" initialZoom={0.8} className="max-w-full rounded-lg border bg-card">
      {/* biome-ignore lint/performance/noImgElement: example component demonstrating PreviewPanel with a plain img */}
      <img
        src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&h=533&fit=crop&q=80"
        alt="Landscape"
        className="h-auto max-w-[600px] rounded-md"
        height={533}
        width={800}
        draggable={false}
      />
    </PreviewPanel>
  )
}
