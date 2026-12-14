// One pose in flight. The main canvas never waits for the next one.
import { lotus } from "./lotus.js";
const paint = lotus();
self.onmessage = ({ data }) => {
  const surface = paint(...data);
  const pose = surface.transferToImageBitmap();
  self.postMessage(pose, [pose]);
};
