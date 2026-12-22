import { ReturnCheckApp } from "@/components/ReturnCheckApp";
import { gateLocation } from "@/lib/server/config";
import { sessionReady } from "@/lib/server/session";

export default function Page() {
  // Live search is only offered where it can work: sign-in configured and the default gate located.
  const liveReady = sessionReady() && gateLocation("Arch Gate")?.ok === true;
  const video = process.env.DEMO_VIDEO_URL;
  return <ReturnCheckApp liveReady={liveReady} videoUrl={video?.startsWith("https://") ? video : null} />;
}
