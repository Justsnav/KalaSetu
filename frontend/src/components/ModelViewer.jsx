import { useEffect, useRef, useState } from "react";
import "@google/model-viewer";
import { ScanEye } from "lucide-react";

/**
 * Spinnable 3D model with "view in your room" AR on supported phones.
 * Default export so it can be lazy-loaded: the 3D engine is large and only
 * products with a model need it.
 */
const ModelViewer = ({ src, iosSrc, title, poster, wall = false, className = "" }) => {
  const ref = useRef(null);
  // "loading" | "error" | "ar" (this device can place it) | "3d" (viewing only)
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const viewer = ref.current;
    const onLoad = () => setStatus(viewer.canActivateAR ? "ar" : "3d");
    const onError = (event) => event.detail?.type === "loadfailure" && setStatus("error");
    viewer.addEventListener("load", onLoad);
    viewer.addEventListener("error", onError);
    return () => {
      viewer.removeEventListener("load", onLoad);
      viewer.removeEventListener("error", onError);
    };
  }, []);

  return (
    <div className={className}>
      <model-viewer
        ref={ref}
        src={src}
        // Without a USDZ file, one is generated on the iPhone from the GLB
        ios-src={iosSrc || undefined}
        poster={poster || undefined}
        alt={`3D model of ${title}`}
        ar // must be true: React sets it as a property, where "" would mean off
        ar-modes="webxr scene-viewer quick-look"
        ar-placement={wall ? "wall" : "floor"}
        ar-scale="auto" // opens at real size, then can be pinched smaller or larger
        camera-controls
        touch-action="pan-y"
        auto-rotate
        shadow-intensity="1"
        style={{ display: "block", width: "100%", height: "clamp(320px, 50vh, 480px)", backgroundColor: "var(--color-slip)" }}
      >
        {/* model-viewer only shows this slot on devices that support AR */}
        <button slot="ar-button" type="button" className="btn btn-ink absolute inset-x-0 bottom-5 mx-auto w-fit">
          <ScanEye size={18} /> {wall ? "See it on your wall" : "See it in your room"}
        </button>
      </model-viewer>
      <p role="status" className="px-5 py-4 text-sm">
        {
          {
            loading: "Loading the 3D model...",
            error: "The 3D model could not be loaded. Its link may be wrong or the host may not allow it.",
            ar: "Drag to turn it around, or place it in your room. It opens at real size; pinch with two fingers to resize it.",
            "3d": "Drag to turn it around. To see it in your room, open this page on your phone.",
          }[status]
        }
      </p>
    </div>
  );
};

export default ModelViewer;
