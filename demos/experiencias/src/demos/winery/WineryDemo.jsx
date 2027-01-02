import DemoExperience from "../shared/DemoExperience.jsx";
import config from "./winery.config.js";

export default function WineryDemo({ onBack }) {
  return <DemoExperience config={config} onBack={onBack} />;
}
