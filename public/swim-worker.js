import { swim } from "./whale.js";
self.onmessage = ({ data }) => {
  const pose = swim(...data).transferToImageBitmap();
  self.postMessage(pose, [pose]);
};
